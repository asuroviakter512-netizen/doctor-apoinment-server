import mongoose, { Document } from "mongoose";
export type UserRole = "patient" | "doctor" | "admin";
export interface IUser extends Document {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    phone?: string;
    avatar?: string;
    isBlocked: boolean;
    createdAt: Date;
    updatedAt: Date;
}
declare const User: mongoose.Model<any, {}, {}, {}, any, any, any>;
export default User;
