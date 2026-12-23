import mongoose from "mongoose";
import dns from "node:dns";
const connectDB = async () => {
    try {
        dns.setServers(["8.8.8.8", "1.1.1.1"]);
        const mongoURI = process.env.MONGODB_URI;
        if (!mongoURI) {
            throw new Error("MONGODB_URI is missing from environment variables");
        }
        await mongoose.connect(mongoURI, {
            dbName: "doctor-appointment-system",
            serverSelectionTimeoutMS: 15000,
        });
        console.log("MongoDB connected successfully");
        console.log("Database: doctor-appointment-system");
    }
    catch (error) {
        console.error("MongoDB connection failed:", error);
        process.exit(1);
    }
};
export default connectDB;
//# sourceMappingURL=db.js.map