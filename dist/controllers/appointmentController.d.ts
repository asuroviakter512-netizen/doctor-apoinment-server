import { Response } from "express";
import { AuthRequest } from "../middleware/authMiddleware.js";
export declare const createAppointment: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getMyAppointments: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getDoctorAppointments: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updateAppointmentStatus: (req: AuthRequest, res: Response) => Promise<void>;
export declare const cancelMyAppointment: (req: AuthRequest, res: Response) => Promise<void>;
