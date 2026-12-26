import { setServers } from "node:dns";
setServers(["8.8.8.8", "1.1.1.1"]);
import express from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/auth.routes.js";
import matchRoutes from "./routes/match.routes.js";

import {
    authenticate,
    adminOnly
} from "./middleware/auth.middleware.js";

const app = express();

app.use(helmet());

app.use(cors({
    origin: process.env.CLIENT_URL
}));

app.use(express.json());

// Health API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "ok"
    });
});

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/matches", matchRoutes);

// Protected profile API
app.get("/api/auth/me", authenticate, (req, res) => {
    res.json({
        user: req.user
    });
});

// Admin test API
app.get("/api/admin/test", authenticate, adminOnly, (req, res) => {
    res.json({
        message: "Welcome Admin"
    });
});

export default app;