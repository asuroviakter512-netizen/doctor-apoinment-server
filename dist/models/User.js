import mongoose, { Schema } from "mongoose";
const userSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 100,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    password: {
        type: String,
        required: true,
        select: false,
    },
    role: {
        type: String,
        enum: ["patient", "doctor", "admin"],
        default: "patient",
        required: true,
    },
    phone: {
        type: String,
        trim: true,
    },
    avatar: {
        type: String,
        trim: true,
    },
    isBlocked: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true });
const User = mongoose.models.User ||
    mongoose.model("User", userSchema);
export default User;
//# sourceMappingURL=User.js.map