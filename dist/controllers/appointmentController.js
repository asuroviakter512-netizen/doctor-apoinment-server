import mongoose from "mongoose";
import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";
// Patient: Book appointment
export const createAppointment = async (req, res) => {
    try {
        const { doctor, appointmentDate, timeSlot, reason } = req.body;
        if (!doctor || !appointmentDate || !timeSlot || !reason) {
            res.status(400).json({
                success: false,
                message: "All appointment fields are required",
            });
            return;
        }
        if (!mongoose.isValidObjectId(doctor)) {
            res.status(400).json({
                success: false,
                message: "Invalid doctor ID",
            });
            return;
        }
        const date = new Date(appointmentDate);
        if (Number.isNaN(date.getTime()) || date <= new Date()) {
            res.status(400).json({
                success: false,
                message: "Please select a future appointment date",
            });
            return;
        }
        const selectedDoctor = await Doctor.findById(doctor);
        if (!selectedDoctor || !selectedDoctor.isAvailable) {
            res.status(404).json({
                success: false,
                message: "Doctor is not available",
            });
            return;
        }
        const day = date.toLocaleDateString("en-US", {
            weekday: "long",
            timeZone: "UTC",
        });
        if (!selectedDoctor.availableDays.includes(day)) {
            res.status(400).json({
                success: false,
                message: "Doctor is not available on this day",
            });
            return;
        }
        if (timeSlot < selectedDoctor.startTime ||
            timeSlot >= selectedDoctor.endTime) {
            res.status(400).json({
                success: false,
                message: "Selected time is outside doctor's working hours",
            });
            return;
        }
        const existingAppointment = await Appointment.findOne({
            doctor,
            appointmentDate: date,
            timeSlot,
            status: { $in: ["pending", "approved"] },
        });
        if (existingAppointment) {
            res.status(409).json({
                success: false,
                message: "This time slot is already booked",
            });
            return;
        }
        const appointment = await Appointment.create({
            patient: req.user.id,
            doctor,
            appointmentDate: date,
            timeSlot,
            reason: String(reason).trim(),
            consultationFee: selectedDoctor.consultationFee,
            status: "pending",
            paymentStatus: "pending",
        });
        res.status(201).json({
            success: true,
            message: "Appointment booked successfully",
            appointment,
        });
    }
    catch (error) {
        console.error("Create appointment error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to book appointment",
        });
    }
};
// Patient: Get own appointments
export const getMyAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find({
            patient: req.user.id,
        })
            .populate({
            path: "doctor",
            populate: {
                path: "user",
                select: "name email",
            },
        })
            .sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            appointments,
        });
    }
    catch (error) {
        console.error("Get patient appointments error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to get appointments",
        });
    }
};
// Doctor: Get own appointments
export const getDoctorAppointments = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({
            user: req.user.id,
        });
        if (!doctor) {
            res.status(404).json({
                success: false,
                message: "Doctor profile not found",
            });
            return;
        }
        const appointments = await Appointment.find({
            doctor: doctor._id,
        })
            .populate("patient", "name email phone")
            .sort({ appointmentDate: 1, timeSlot: 1 });
        res.status(200).json({
            success: true,
            appointments,
        });
    }
    catch (error) {
        console.error("Get doctor appointments error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to get appointments",
        });
    }
};
// Doctor: Update appointment status
export const updateAppointmentStatus = async (req, res) => {
    try {
        const { status } = req.body;
        if (!["approved", "cancelled", "completed"].includes(status)) {
            res.status(400).json({
                success: false,
                message: "Invalid appointment status",
            });
            return;
        }
        const doctor = await Doctor.findOne({
            user: req.user.id,
        });
        if (!doctor) {
            res.status(404).json({
                success: false,
                message: "Doctor profile not found",
            });
            return;
        }
        const appointment = await Appointment.findOne({
            _id: req.params.id,
            doctor: doctor._id,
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
                message: "This appointment can no longer be updated",
            });
            return;
        }
        if (status === "completed" && appointment.paymentStatus !== "paid") {
            res.status(400).json({
                success: false,
                message: "Only paid appointments can be completed",
            });
            return;
        }
        appointment.status = status;
        await appointment.save();
        res.status(200).json({
            success: true,
            message: "Appointment status updated",
            appointment,
        });
    }
    catch (error) {
        console.error("Update appointment error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to update appointment",
        });
    }
};
// Patient: Cancel own appointment
export const cancelMyAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.findOne({
            _id: req.params.id,
            patient: req.user.id,
        });
        if (!appointment) {
            res.status(404).json({
                success: false,
                message: "Appointment not found",
            });
            return;
        }
        if (appointment.status === "completed" ||
            appointment.status === "cancelled") {
            res.status(400).json({
                success: false,
                message: "Appointment cannot be cancelled",
            });
            return;
        }
        appointment.status = "cancelled";
        await appointment.save();
        res.status(200).json({
            success: true,
            message: "Appointment cancelled",
            appointment,
        });
    }
    catch (error) {
        console.error("Cancel appointment error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to cancel appointment",
        });
    }
};
//# sourceMappingURL=appointmentController.js.map