import Doctor from "../models/Doctor.js";
import User from "../models/User.js";
// Create doctor profile (Admin only)
export const createDoctor = async (req, res) => {
    try {
        const { user, specialization, qualification, experience, consultationFee, bio, availableDays, startTime, endTime, slotDuration, } = req.body;
        if (!user ||
            !specialization ||
            !qualification ||
            experience === undefined ||
            consultationFee === undefined) {
            res.status(400).json({
                success: false,
                message: "Required doctor information is missing",
            });
            return;
        }
        const account = await User.findById(user);
        if (!account || account.role !== "doctor") {
            res.status(400).json({
                success: false,
                message: "A valid doctor account is required",
            });
            return;
        }
        const existingDoctor = await Doctor.findOne({ user });
        if (existingDoctor) {
            res.status(409).json({
                success: false,
                message: "Doctor profile already exists",
            });
            return;
        }
        const doctor = await Doctor.create({
            user,
            specialization,
            qualification,
            experience,
            consultationFee,
            bio,
            availableDays,
            startTime,
            endTime,
            slotDuration,
        });
        res.status(201).json({
            success: true,
            message: "Doctor profile created",
            doctor,
        });
    }
    catch (error) {
        console.error("Create doctor error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to create doctor profile",
        });
    }
};
// Get doctors with search, filter, sort and pagination
export const getDoctors = async (req, res) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
        const search = String(req.query.search || "").trim();
        const specialization = String(req.query.specialization || "").trim();
        const sort = String(req.query.sort || "newest");
        const filter = {
            isAvailable: true,
        };
        if (specialization) {
            filter.specialization = specialization;
        }
        if (search) {
            const users = await User.find({
                role: "doctor",
                name: { $regex: search, $options: "i" },
            }).select("_id");
            filter.$or = [
                {
                    specialization: {
                        $regex: search,
                        $options: "i",
                    },
                },
                {
                    qualification: {
                        $regex: search,
                        $options: "i",
                    },
                },
                {
                    user: {
                        $in: users.map((item) => item._id),
                    },
                },
            ];
        }
        const sortOption = sort === "fee-low"
            ? { consultationFee: 1 }
            : sort === "fee-high"
                ? { consultationFee: -1 }
                : { createdAt: -1 };
        const [doctors, total] = await Promise.all([
            Doctor.find(filter)
                .populate("user", "name email avatar")
                .sort(sortOption)
                .skip((page - 1) * limit)
                .limit(limit),
            Doctor.countDocuments(filter),
        ]);
        res.status(200).json({
            success: true,
            doctors,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    }
    catch (error) {
        console.error("Get doctors error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to get doctors",
        });
    }
};
// Get single doctor
export const getDoctorById = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id).populate("user", "name email avatar");
        if (!doctor) {
            res.status(404).json({
                success: false,
                message: "Doctor not found",
            });
            return;
        }
        res.status(200).json({
            success: true,
            doctor,
        });
    }
    catch {
        res.status(400).json({
            success: false,
            message: "Invalid doctor ID",
        });
    }
};
// Update own doctor profile
export const updateDoctor = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({
            user: req.user?.id,
        });
        if (!doctor) {
            res.status(404).json({
                success: false,
                message: "Doctor profile not found",
            });
            return;
        }
        const allowedFields = [
            "specialization",
            "qualification",
            "experience",
            "consultationFee",
            "bio",
            "availableDays",
            "startTime",
            "endTime",
            "slotDuration",
            "isAvailable",
        ];
        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                doctor[field] = req.body[field];
            }
        }
        await doctor.save();
        res.status(200).json({
            success: true,
            message: "Doctor profile updated",
            doctor,
        });
    }
    catch (error) {
        console.error("Update doctor error:", error);
        res.status(400).json({
            success: false,
            message: "Failed to update doctor profile",
        });
    }
};
// Delete doctor profile (Admin only)
export const deleteDoctor = async (req, res) => {
    try {
        const doctor = await Doctor.findByIdAndDelete(req.params.id);
        if (!doctor) {
            res.status(404).json({
                success: false,
                message: "Doctor not found",
            });
            return;
        }
        res.status(200).json({
            success: true,
            message: "Doctor profile deleted",
        });
    }
    catch {
        res.status(400).json({
            success: false,
            message: "Invalid doctor ID",
        });
    }
};
//# sourceMappingURL=doctorController.js.map