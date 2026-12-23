import { Request, Response } from "express";
import { AuthRequest } from "../middleware/authMiddleware.js";
export declare const initiatePayment: (req: AuthRequest, res: Response) => Promise<void>;
export declare const paymentSuccess: (req: Request, res: Response) => Promise<void>;
export declare const paymentFail: (req: Request, res: Response) => Promise<void>;
export declare const paymentCancel: (req: Request, res: Response) => Promise<void>;
export declare const paymentIpn: (req: Request, res: Response) => Promise<void>;
