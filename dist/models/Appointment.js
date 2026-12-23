import mongoose, { Schema } from "mongoose";
const appointmentSchema = new Schema({
    patient: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    doctor: {
        type: Schema.Types.ObjectId,
        ref: "Doctor",
        required: true,
    },
    appointmentDate: {
        type: Date,
        required: true,
    },
    timeSlot: {
        type: String,
        required: true,
        trim: true,
    },
    reason: {
        type: String,
        required: true,
        trim: true,
        maxlength: 1000,
    },
    consultationFee: {
        type: Number,
        required: true,
        min: 0,
    },
    status: {
        type: String,
        enum: ["pending", "approved", "cancelled", "completed"],
        default: "pending",
    },
    paymentStatus: {
        type: String,
        enum: ["pending", "paid", "failed", "refunded"],
        default: "pending",
    },
    paymentId: {
        type: String,
        default: null,
    },
}, { timestamps: true });
appointmentSchema.index({
    patient: 1,
    createdAt: -1,
});
appointmentSchema.index({
    doctor: 1,
    appointmentDate: 1,
    timeSlot: 1,
    status: 1,
});
const Appointment = mongoose.models.Appointment ||
    mongoose.model("Appointment", appointmentSchema);
export default Appointment;
//# sourceMappingURL=Appointment.js.map