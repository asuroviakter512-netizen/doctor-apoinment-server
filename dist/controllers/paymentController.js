import mongoose from "mongoose";
import Appointment from "../models/Appointment.js";
const GATEWAY_URL = "https://sandbox.sslcommerz.com/gwprocess/v4/api.php";
const VALIDATION_URL = "https://sandbox.sslcommerz.com/validator/api/validationserverAPI.php";
const getClientUrl = () => {
    return (process.env.CLIENT_URL || "http://localhost:3000").replace(/\/$/, "");
};
const redirectToResult = (res, status, appointmentId) => {
    const params = new URLSearchParams({ status });
    if (appointmentId) {
        params.set("appointmentId", appointmentId);
    }
    res.redirect(`${getClientUrl()}/payment/result?${params.toString()}`);
};
const validateGatewayPayment = async (valId, tranId, expectedAmount) => {
    const storeId = process.env.SSLCOMMERZ_STORE_ID?.trim();
    const storePassword = process.env.SSLCOMMERZ_STORE_PASSWORD?.trim();
    if (!storeId || !storePassword) {
        throw new Error("SSLCommerz credentials are not configured");
    }
    const params = new URLSearchParams({
        val_id: valId,
        store_id: storeId,
        store_passwd: storePassword,
        format: "json",
    });
    const response = await fetch(`${VALIDATION_URL}?${params.toString()}`);
    if (!response.ok) {
        throw new Error("SSLCommerz validation request failed");
    }
    const result = (await response.json());
    const validStatus = result.status === "VALID" ||
        result.status === "VALIDATED";
    const amountMatches = Number(result.amount).toFixed(2) ===
        Number(expectedAmount).toFixed(2);
    const storeMatches = !result.store_id || result.store_id === storeId;
    return (validStatus &&
        result.tran_id === tranId &&
        result.currency === "BDT" &&
        amountMatches &&
        storeMatches);
};
// Patient: Initiate payment.
export const initiatePayment = async (req, res) => {
    try {
        console.log("PAYMENT INITIATE FUNCTION CALLED");
        const { appointmentId } = req.body;
        if (!mongoose.isValidObjectId(appointmentId)) {
            res.status(400).json({
                success: false,
                message: "Valid appointment ID is required",
            });
            return;
        }
        const appointment = await Appointment.findOne({
            _id: appointmentId,
            patient: req.user.id,
        })
            .populate("patient", "name email phone")
            .populate({
            path: "doctor",
            populate: {
                path: "user",
                select: "name",
            },
        });
        if (!appointment) {
            res.status(404).json({
                success: false,
                message: "Appointment not found",
            });
            return;
        }
        if (appointment.status === "cancelled" ||
            appointment.status === "completed") {
            res.status(400).json({
                success: false,
                message: "This appointment cannot be paid",
            });
            return;
        }
        if (appointment.paymentStatus === "paid") {
            res.status(400).json({
                success: false,
                message: "Appointment is already paid",
            });
            return;
        }
        if (appointment.consultationFee <= 0) {
            res.status(400).json({
                success: false,
                message: "Invalid appointment amount",
            });
            return;
        }
        const storeId = process.env.SSLCOMMERZ_STORE_ID?.trim();
        const storePassword = process.env.SSLCOMMERZ_STORE_PASSWORD?.trim();
        const serverUrl = process.env.SERVER_URL?.trim().replace(/\/$/, "");
        // Safe debugging: never prints the actual credentials.
        console.log("PAYMENT ENV CHECK:", {
            storeId: Boolean(storeId),
            storePassword: Boolean(storePassword),
            serverUrl: Boolean(serverUrl),
        });
        console.log("PAYMENT CONFIG VALUES:", {
            storeIdLength: storeId?.length ?? 0,
            storePasswordLength: storePassword?.length ?? 0,
            serverUrl: serverUrl || "MISSING",
        });
        if (!storeId || !storePassword || !serverUrl) {
            console.error("PAYMENT CONFIGURATION IS INCOMPLETE");
            res.status(500).json({
                success: false,
                message: "Payment configuration is incomplete",
            });
            return;
        }
        const patient = appointment.patient;
        const doctor = appointment.doctor;
        const tranId = `APT_${appointment._id}_${Date.now()}`;
        const paymentData = new URLSearchParams({
            store_id: storeId,
            store_passwd: storePassword,
            total_amount: Number(appointment.consultationFee).toFixed(2),
            currency: "BDT",
            tran_id: tranId,
            success_url: `${serverUrl}/api/payments/success`,
            fail_url: `${serverUrl}/api/payments/fail`,
            cancel_url: `${serverUrl}/api/payments/cancel`,
            ipn_url: `${serverUrl}/api/payments/ipn`,
            cus_name: patient?.name || "Patient",
            cus_email: patient?.email || "patient@example.com",
            cus_add1: "Bangladesh",
            cus_city: "Dhaka",
            cus_postcode: "1000",
            cus_country: "Bangladesh",
            cus_phone: patient?.phone || "01700000000",
            shipping_method: "NO",
            product_name: `Doctor Appointment - ${doctor?.user?.name || "Doctor"}`,
            product_category: "Healthcare",
            product_profile: "general",
        });
        const gatewayResponse = await fetch(GATEWAY_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: paymentData,
        });
        if (!gatewayResponse.ok) {
            const errorText = await gatewayResponse.text();
            console.error("SSLCommerz gateway HTTP error:", gatewayResponse.status, errorText);
            res.status(502).json({
                success: false,
                message: "Payment gateway is unavailable",
            });
            return;
        }
        const gatewayResult = (await gatewayResponse.json());
        if (gatewayResult.status !== "SUCCESS" ||
            !gatewayResult.GatewayPageURL) {
            console.error("SSLCommerz initiation failed:", gatewayResult.failedreason);
            res.status(400).json({
                success: false,
                message: gatewayResult.failedreason || "Payment initiation failed",
            });
            return;
        }
        appointment.paymentId = tranId;
        appointment.paymentStatus = "pending";
        await appointment.save();
        res.status(200).json({
            success: true,
            message: "Payment session created",
            paymentUrl: gatewayResult.GatewayPageURL,
            tranId,
        });
    }
    catch (error) {
        console.error("Payment initiation error:", error);
        res.status(500).json({
            success: false,
            message: "Could not initiate payment",
        });
    }
};
// SSLCommerz success callback.
export const paymentSuccess = async (req, res) => {
    try {
        const valId = String(req.body.val_id || "");
        const tranId = String(req.body.tran_id || "");
        if (!valId || !tranId) {
            redirectToResult(res, "verification_failed");
            return;
        }
        const appointment = await Appointment.findOne({
            paymentId: tranId,
        });
        if (!appointment) {
            redirectToResult(res, "verification_failed");
            return;
        }
        const isValid = await validateGatewayPayment(valId, tranId, appointment.consultationFee);
        if (!isValid || appointment.status === "cancelled") {
            redirectToResult(res, "verification_failed", appointment._id.toString());
            return;
        }
        if (appointment.paymentStatus !== "paid") {
            appointment.paymentStatus = "paid";
            await appointment.save();
        }
        redirectToResult(res, "success", appointment._id.toString());
    }
    catch (error) {
        console.error("Payment success callback error:", error);
        redirectToResult(res, "verification_failed");
    }
};
// SSLCommerz failed callback.
export const paymentFail = async (req, res) => {
    try {
        const tranId = String(req.body.tran_id || "");
        const appointment = tranId
            ? await Appointment.findOne({ paymentId: tranId })
            : null;
        if (appointment && appointment.paymentStatus !== "paid") {
            appointment.paymentStatus = "failed";
            await appointment.save();
        }
        redirectToResult(res, "failed", appointment?._id.toString());
    }
    catch (error) {
        console.error("Payment failure callback error:", error);
        redirectToResult(res, "failed");
    }
};
// SSLCommerz cancelled callback.
export const paymentCancel = async (req, res) => {
    try {
        const tranId = String(req.body.tran_id || "");
        const appointment = tranId
            ? await Appointment.findOne({ paymentId: tranId })
            : null;
        if (appointment && appointment.paymentStatus !== "paid") {
            appointment.paymentStatus = "failed";
            await appointment.save();
        }
        redirectToResult(res, "cancelled", appointment?._id.toString());
    }
    catch (error) {
        console.error("Payment cancel callback error:", error);
        redirectToResult(res, "cancelled");
    }
};
// SSLCommerz IPN callback.
export const paymentIpn = async (req, res) => {
    try {
        const valId = String(req.body.val_id || "");
        const tranId = String(req.body.tran_id || "");
        if (!valId || !tranId) {
            res.status(400).json({
                success: false,
                message: "Payment validation information is missing",
            });
            return;
        }
        const appointment = await Appointment.findOne({
            paymentId: tranId,
        });
        if (!appointment) {
            res.status(404).json({
                success: false,
                message: "Appointment not found",
            });
            return;
        }
        const isValid = await validateGatewayPayment(valId, tranId, appointment.consultationFee);
        if (!isValid || appointment.status === "cancelled") {
            res.status(400).json({
                success: false,
                message: "Payment verification failed",
            });
            return;
        }
        if (appointment.paymentStatus !== "paid") {
            appointment.paymentStatus = "paid";
            await appointment.save();
        }
        res.status(200).json({
            success: true,
            message: "IPN payment verified",
        });
    }
    catch (error) {
        console.error("Payment IPN error:", error);
        res.status(500).json({
            success: false,
            message: "IPN verification failed",
        });
    }
};
//# sourceMappingURL=paymentController.js.map