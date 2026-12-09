import dns from "dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);

import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";
import staffRoutes from "./routes/staffRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import trackRoutes from "./routes/trackRoutes.js";


dotenv.config();
const app = express();

// Keep local development origins and allow the deployed frontend through CLIENT_URL.
const allowedOrigins = [
  "http://localhost:5173",
  "http://192.168.1.41:5173",
  "https://stitchbook.vercel.app",
  ...(process.env.CLIENT_URL || "").split(",").map((url) => url.trim()).filter(Boolean),
];

app.use(cors({
  origin(origin, callback) {
    // Requests from Postman and server-side clients do not send an Origin header.
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
}));
app.use(express.json());

app.get("/", (req, res) => res.json({ ok: true, message: "StitchBook API" }));
app.use("/api/auth", authRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/track", trackRoutes);

// Central error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Server error" });
});

const PORT = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server on ${PORT}`));
  })
  .catch((err) => console.error("DB connect failed:", err));
