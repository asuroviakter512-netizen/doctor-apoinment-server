import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import doctorRoutes from "./routes/doctorRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
dotenv.config();
console.log("PAYMENT CONFIG CHECK:", {
    storeId: Boolean(process.env.SSLCOMMERZ_STORE_ID?.trim()),
    storePassword: Boolean(process.env.SSLCOMMERZ_STORE_PASSWORD?.trim()),
    serverUrl: Boolean(process.env.SERVER_URL?.trim()),
});
const app = express();
const allowedOrigins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://doctor-apoinment-client1.vercel.app",
];
app.use((req, _res, next) => {
    console.log("INCOMING REQUEST:", req.method, req.originalUrl);
    next();
});
app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        }
        else {
            callback(new Error("Not allowed by CORS"));
        }
    },
    credentials: true,
}));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.get("/", (_req, res) => {
    res.json({
        success: true,
        message: "Doctor Appointment System API is running",
    });
});
app.get("/api/health", (_req, res) => {
    res.json({
        success: true,
        message: "Server is healthy",
    });
});
app.use("/api/auth", authRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/payments", paymentRoutes);
const PORT = Number(process.env.PORT) || 5000;
const startServer = async () => {
    await connectDB();
    app.listen(PORT, "0.0.0.0", () => {
        console.log(`Server running on port ${PORT}`);
    });
};
startServer();
//# sourceMappingURL=server.js.map