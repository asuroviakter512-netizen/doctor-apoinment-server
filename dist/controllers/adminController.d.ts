import { Request, Response } from "express";
export declare const getAllUsers: (req: Request, res: Response) => Promise<void>;
export declare const updateUserRole: (req: Request, res: Response) => Promise<void>;
export declare const updateUserBlockStatus: (req: Request, res: Response) => Promise<void>;
export declare const getAdminStats: (_req: Request, res: Response) => Promise<void>;
export declare const getAllAppointments: (req: Request, res: Response) => Promise<void>;
export declare const getAllPayments: (req: Request, res: Response) => Promise<void>;
