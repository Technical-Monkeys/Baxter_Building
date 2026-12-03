import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import cookieParser from "cookie-parser";
import connectDB from "./src/config/db.js";
import heroRoutes from "./src/routes/heroRoutes.js";
import userRoutes from "./src/routes/userRoutes.js";
import adminRoutes from "./src/routes/adminRoutes.js";
import authorize from "./src/middleware/authorize.js";
import authenticate from "./src/middleware/authenticate.js";
import { startHeroRecoveryService } from "./src/services/heroRecoveryService.js";

dotenv.config();

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true
    })
);
app.use(cookieParser());
app.use(express.json());

await connectDB();
await startHeroRecoveryService();

app.get("/", (req, res) => {
    res.send("Server is running");
});

app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/hero', authenticate, authorize("HERO"), heroRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port http://localhost:${PORT}`);
});