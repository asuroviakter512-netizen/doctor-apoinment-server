import { Request, Response } from "express";
import { AuthRequest } from "../middleware/authMiddleware.js";
export declare const createDoctor: (req: Request, res: Response) => Promise<void>;
export declare const getDoctors: (req: Request, res: Response) => Promise<void>;
export declare const getDoctorById: (req: Request, res: Response) => Promise<void>;
export declare const updateDoctor: (req: AuthRequest, res: Response) => Promise<void>;
export declare const deleteDoctor: (req: Request, res: Response) => Promise<void>;
