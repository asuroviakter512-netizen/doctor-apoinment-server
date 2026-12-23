import mongoose, { Schema } from "mongoose";
const doctorSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true,
    },
    specialization: {
        type: String,
        required: true,
        trim: true,
    },
    qualification: {
        type: String,
        required: true,
        trim: true,
    },
    experience: {
        type: Number,
        required: true,
        min: 0,
    },
    consultationFee: {
        type: Number,
        required: true,
        min: 0,
    },
    bio: {
        type: String,
        default: "",
        maxlength: 1000,
    },
    availableDays: {
        type: [String],
        enum: [
            "Saturday",
            "Sunday",
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
        ],
        default: [],
    },
    startTime: {
        type: String,
        default: "09:00",
    },
    endTime: {
        type: String,
        default: "17:00",
    },
    slotDuration: {
        type: Number,
        default: 30,
        min: 10,
    },
    isAvailable: {
        type: Boolean,
        default: true,
    },
}, { timestamps: true });
const Doctor = mongoose.models.Doctor ||
    mongoose.model("Doctor", doctorSchema);
export default Doctor;
//# sourceMappingURL=Doctor.js.map