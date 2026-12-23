import { Router } from "express";
import { getAllUsers, updateUserRole, updateUserBlockStatus, getAdminStats, getAllAppointments, getAllPayments, } from "../controllers/adminController.js";
import { verifyToken, authorizeRoles, } from "../middleware/authMiddleware.js";
const router = Router();
// All admin routes require authentication and admin role
router.use(verifyToken, authorizeRoles("admin"));
router.get("/stats", getAdminStats);
router.get("/users", getAllUsers);
router.patch("/users/:id/role", updateUserRole);
router.patch("/users/:id/block", updateUserBlockStatus);
router.get("/appointments", getAllAppointments);
router.get("/payments", getAllPayments);
export default router;
//# sourceMappingURL=adminRoutes.js.map