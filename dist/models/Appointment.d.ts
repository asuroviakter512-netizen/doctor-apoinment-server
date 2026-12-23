import mongoose, { Document } from "mongoose";
export type AppointmentStatus = "pending" | "approved" | "cancelled" | "completed";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export interface IAppointment extends Document {
    patient: mongoose.Types.ObjectId;
    doctor: mongoose.Types.ObjectId;
    appointmentDate: Date;
    timeSlot: string;
    reason: string;
    consultationFee: number;
    status: AppointmentStatus;
    paymentStatus: PaymentStatus;
    paymentId?: string;
    createdAt: Date;
    updatedAt: Date;
}
declare const Appointment: mongoose.Model<any, {}, {}, {}, any, any, any>;
export default Appointment;
