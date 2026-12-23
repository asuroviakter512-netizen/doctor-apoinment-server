import mongoose, { Document } from "mongoose";
export interface IDoctor extends Document {
    user: mongoose.Types.ObjectId;
    specialization: string;
    qualification: string;
    experience: number;
    consultationFee: number;
    bio: string;
    availableDays: string[];
    startTime: string;
    endTime: string;
    slotDuration: number;
    isAvailable: boolean;
    createdAt: Date;
    updatedAt: Date;
}
declare const Doctor: mongoose.Model<any, {}, {}, {}, any, any, any>;
export default Doctor;
