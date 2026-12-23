
import { Router } from "express";

import {
  createAppointment,
  getMyAppointments,
  getDoctorAppointments,
  updateAppointmentStatus,
  cancelMyAppointment,
} from "../controllers/appointmentController.js";

import {
  verifyToken,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = Router();

router.post(
  "/",
  verifyToken,
  authorizeRoles("patient"),
  createAppointment
);

router.get(
  "/my",
  verifyToken,
  authorizeRoles("patient"),
  getMyAppointments
);

router.patch(
  "/:id/cancel",
  verifyToken,
  authorizeRoles("patient"),
  cancelMyAppointment
);

router.get(
  "/doctor/my",
  verifyToken,
  authorizeRoles("doctor"),
  getDoctorAppointments
);

router.patch(
  "/:id/status",
  verifyToken,
  authorizeRoles("doctor"),
  updateAppointmentStatus
);

export default router;
