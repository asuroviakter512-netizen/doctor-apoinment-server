
import { Router } from "express";
import {
  createDoctor,
  getDoctors,
  getDoctorById,
  updateDoctor,
  deleteDoctor,
} from "../controllers/doctorController.js";

import {
  verifyToken,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getDoctors);
router.get("/:id", getDoctorById);

router.post(
  "/",
  verifyToken,
  authorizeRoles("admin"),
  createDoctor
);

router.patch(
  "/profile",
  verifyToken,
  authorizeRoles("doctor"),
  updateDoctor
);

router.delete(
  "/:id",
  verifyToken,
  authorizeRoles("admin"),
  deleteDoctor
);

export default router;
