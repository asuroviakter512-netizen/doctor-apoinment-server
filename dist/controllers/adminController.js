import mongoose from "mongoose";
import User from "../models/User.js";
import Doctor from "../models/Doctor.js";
import Appointment from "../models/Appointment.js";
// Admin: Get all users with search, filter and pagination
export const getAllUsers = async (req, res) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
        const search = String(req.query.search || "").trim();
        const role = String(req.query.role || "").trim();
        const filter = {};
        if (["patient", "doctor", "admin"].includes(role)) {
            filter.role = role;
        }
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
            ];
        }
        const [users, total] = await Promise.all([
            User.find(filter)
                .select("-password")
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit),
            User.countDocuments(filter),
        ]);
        res.status(200).json({
            success: true,
            users,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    }
    catch (error) {
        console.error("Get users error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to get users",
        });
    }
};
// Admin: Change user role
export const updateUserRole = async (req, res) => {
    try {
        const { role } = req.body;
        if (!["patient", "doctor", "admin"].includes(role)) {
            res.status(400).json({
                success: false,
                message: "Invalid user role",
            });
            return;
        }
        if (!mongoose.isValidObjectId(req.params.id)) {
            res.status(400).json({
                success: false,
                message: "Invalid user ID",
            });
            return;
        }
        const user = await User.findById(req.params.id);
        if (!user) {
            res.status(404).json({
                success: false,
                message: "User not found",
            });
            return;
        }
        user.role = role;
        await user.save();
        res.status(200).json({
            success: true,
            message: "User role updated",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isBlocked: user.isBlocked,
            },
        });
    }
    catch (error) {
        console.error("Update role error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to update user role",
        });
    }
};
// Admin: Block or unblock user
export const updateUserBlockStatus = async (req, res) => {
    try {
        const { isBlocked } = req.body;
        if (typeof isBlocked !== "boolean") {
            res.status(400).json({
                success: false,
                message: "isBlocked must be true or false",
            });
            return;
        }
        if (!mongoose.isValidObjectId(req.params.id)) {
            res.status(400).json({
                success: false,
                message: "Invalid user ID",
            });
            return;
        }
        const user = await User.findById(req.params.id);
        if (!user) {
            res.status(404).json({
                success: false,
                message: "User not found",
            });
            return;
        }
        user.isBlocked = isBlocked;
        await user.save();
        res.status(200).json({
            success: true,
            message: isBlocked ? "User blocked" : "User unblocked",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isBlocked: user.isBlocked,
            },
        });
    }
    catch (error) {
        console.error("Update block status error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to update block status",
        });
    }
};
// Admin: Dashboard statistics
export const getAdminStats = async (_req, res) => {
    try {
        const [totalUsers, totalPatients, totalDoctors, totalAppointments, pendingAppointments, approvedAppointments, completedAppointments, cancelledAppointments, totalPayments, paidPayments, pendingPayments, failedPayments, revenueResult,] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ role: "patient" }),
            User.countDocuments({ role: "doctor" }),
            Appointment.countDocuments(),
            Appointment.countDocuments({ status: "pending" }),
            Appointment.countDocuments({ status: "approved" }),
            Appointment.countDocuments({ status: "completed" }),
            Appointment.countDocuments({ status: "cancelled" }),
            Appointment.countDocuments({ paymentStatus: { $in: ["pending", "paid", "failed", "refunded"] } }),
            Appointment.countDocuments({ paymentStatus: "paid" }),
            Appointment.countDocuments({ paymentStatus: "pending" }),
            Appointment.countDocuments({ paymentStatus: "failed" }),
            Appointment.aggregate([
                { $match: { paymentStatus: "paid" } },
                { $group: { _id: null, total: { $sum: "$consultationFee" } } },
            ]),
        ]);
        res.status(200).json({
            success: true,
            stats: {
                totalUsers,
                totalPatients,
                totalDoctors,
                totalAppointments,
                pendingAppointments,
                approvedAppointments,
                completedAppointments,
                cancelledAppointments,
                totalPayments,
                paidPayments,
                pendingPayments,
                failedPayments,
                totalRevenue: revenueResult[0]?.total || 0,
            },
        });
    }
    catch (error) {
        console.error("Admin stats error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to get dashboard statistics",
        });
    }
};
// Admin: View all appointments
export const getAllAppointments = async (req, res) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
        const status = String(req.query.status || "").trim();
        const filter = {};
        if (["pending", "approved", "cancelled", "completed"].includes(status)) {
            filter.status = status;
        }
        const [appointments, total] = await Promise.all([
            Appointment.find(filter)
                .populate("patient", "name email")
                .populate({
                path: "doctor",
                populate: {
                    path: "user",
                    select: "name email",
                },
            })
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit),
            Appointment.countDocuments(filter),
        ]);
        res.status(200).json({
            success: true,
            appointments,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    }
    catch (error) {
        console.error("Get all appointments error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to get appointments",
        });
    }
};
// Admin: View all payment records with search, filter and pagination
export const getAllPayments = async (req, res) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
        const search = String(req.query.search || "").trim();
        const paymentStatus = String(req.query.status || "").trim();
        const filter = {};
        if (["pending", "paid", "failed", "refunded"].includes(paymentStatus)) {
            filter.paymentStatus = paymentStatus;
        }
        if (search) {
            const matchingUsers = await User.find({
                $or: [
                    { name: { $regex: search, $options: "i" } },
                    { email: { $regex: search, $options: "i" } },
                ],
            }).select("_id");
            const userIds = matchingUsers.map((user) => user._id);
            const matchingDoctors = await Doctor.find({
                user: { $in: userIds },
            }).select("_id");
            const doctorIds = matchingDoctors.map((doctor) => doctor._id);
            filter.$or = [
                { paymentId: { $regex: search, $options: "i" } },
                { patient: { $in: userIds } },
                { doctor: { $in: doctorIds } },
            ];
        }
        const [payments, total] = await Promise.all([
            Appointment.find(filter)
                .populate("patient", "name email")
                .populate({
                path: "doctor",
                populate: {
                    path: "user",
                    select: "name email",
                },
            })
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit),
            Appointment.countDocuments(filter),
        ]);
        res.status(200).json({
            success: true,
            payments,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    }
    catch (error) {
        console.error("Get all payments error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to get payment records",
        });
    }
};
//# sourceMappingURL=adminController.js.map