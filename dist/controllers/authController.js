import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import { randomBytes } from "crypto";
import User from "../models/User.js";
const createToken = (id) => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error("JWT_SECRET is not configured");
    }
    return jwt.sign({ id }, secret, { expiresIn: "7d" });
};
const getSafeUser = (user) => ({
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar || "",
});
// Register patient
export const register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        if (!name || !email || !password) {
            res.status(400).json({
                success: false,
                message: "Name, email and password are required",
            });
            return;
        }
        if (typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string") {
            res.status(400).json({
                success: false,
                message: "Invalid input format",
            });
            return;
        }
        if (name.trim().length < 2 || name.trim().length > 100) {
            res.status(400).json({
                success: false,
                message: "Name must contain 2 to 100 characters",
            });
            return;
        }
        if (password.length < 8) {
            res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters",
            });
            return;
        }
        if (role && role !== "patient") {
            res.status(403).json({
                success: false,
                message: "Only patient registration is allowed",
            });
            return;
        }
        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await User.findOne({
            email: normalizedEmail,
        });
        if (existingUser) {
            res.status(409).json({
                success: false,
                message: "Email already registered",
            });
            return;
        }
        const hashedPassword = await bcrypt.hash(password, 12);
        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: "patient",
        });
        res.status(201).json({
            success: true,
            message: "Registration successful",
            token: createToken(user._id.toString()),
            user: getSafeUser(user),
        });
    }
    catch (error) {
        console.error("Registration error:", error);
        if (error.code === 11000) {
            res.status(409).json({
                success: false,
                message: "Email already registered",
            });
            return;
        }
        res.status(500).json({
            success: false,
            message: "Registration failed",
        });
    }
};
// Email and password login
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            res.status(400).json({
                success: false,
                message: "Email and password are required",
            });
            return;
        }
        const normalizedEmail = String(email).trim().toLowerCase();
        const user = await User.findOne({
            email: normalizedEmail,
        }).select("+password");
        if (!user) {
            res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
            return;
        }
        if (user.isBlocked) {
            res.status(403).json({
                success: false,
                message: "Your account has been blocked",
            });
            return;
        }
        const isPasswordValid = await bcrypt.compare(String(password), user.password);
        if (!isPasswordValid) {
            res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
            return;
        }
        res.status(200).json({
            success: true,
            message: "Login successful",
            token: createToken(user._id.toString()),
            user: getSafeUser(user),
        });
    }
    catch (error) {
        console.error("Login error:", error);
        res.status(500).json({
            success: false,
            message: "Login failed",
        });
    }
};
// Google login
export const googleLogin = async (req, res) => {
    try {
        const { credential } = req.body;
        const clientId = process.env.GOOGLE_CLIENT_ID;
        if (!credential || typeof credential !== "string") {
            res.status(400).json({
                success: false,
                message: "Google credential is required",
            });
            return;
        }
        if (!clientId) {
            res.status(500).json({
                success: false,
                message: "Google authentication is not configured",
            });
            return;
        }
        const googleClient = new OAuth2Client(clientId);
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: clientId,
        });
        const payload = ticket.getPayload();
        if (!payload ||
            !payload.sub ||
            !payload.email ||
            !payload.email_verified) {
            res.status(401).json({
                success: false,
                message: "Google account verification failed",
            });
            return;
        }
        const normalizedEmail = payload.email.toLowerCase();
        let user = await User.findOne({
            email: normalizedEmail,
        });
        if (user?.isBlocked) {
            res.status(403).json({
                success: false,
                message: "Your account has been blocked",
            });
            return;
        }
        if (!user) {
            const randomPassword = randomBytes(32).toString("hex");
            const hashedPassword = await bcrypt.hash(randomPassword, 12);
            user = await User.create({
                name: payload.name || "Google User",
                email: normalizedEmail,
                password: hashedPassword,
                avatar: payload.picture || "",
                role: "patient",
            });
        }
        res.status(200).json({
            success: true,
            message: "Google login successful",
            token: createToken(user._id.toString()),
            user: getSafeUser(user),
        });
    }
    catch (error) {
        console.error("Google login error:", error);
        res.status(401).json({
            success: false,
            message: "Google authentication failed",
        });
    }
};
// Current logged-in user
export const getMe = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: "Authentication required",
            });
            return;
        }
        const user = await User.findById(req.user.id).select("-password");
        if (!user) {
            res.status(404).json({
                success: false,
                message: "User not found",
            });
            return;
        }
        res.status(200).json({
            success: true,
            user: getSafeUser(user),
        });
    }
    catch (error) {
        console.error("Get user error:", error);
        res.status(500).json({
            success: false,
            message: "Could not get user information",
        });
    }
};
//# sourceMappingURL=authController.js.map