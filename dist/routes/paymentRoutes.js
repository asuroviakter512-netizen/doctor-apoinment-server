import { Router } from "express";
import { initiatePayment, paymentSuccess, paymentFail, paymentCancel, paymentIpn, } from "../controllers/paymentController.js";
import { verifyToken, authorizeRoles, } from "../middleware/authMiddleware.js";
const router = Router();
// Patient: Start a payment session.
router.post("/initiate", verifyToken, authorizeRoles("patient"), initiatePayment);
// SSLCommerz server callbacks.
// These routes are public because the gateway calls them.
// Payment is only marked paid after server-side validation.
router.post("/success", paymentSuccess);
router.post("/fail", paymentFail);
router.post("/cancel", paymentCancel);
router.post("/ipn", paymentIpn);
export default router;
//# sourceMappingURL=paymentRoutes.js.map