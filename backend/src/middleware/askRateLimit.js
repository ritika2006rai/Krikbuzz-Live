import rateLimit from "express-rate-limit";

export const askRateLimit = rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    keyGenerator: (req) => req.user._id.toString(),
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many questions. Please try again later."
    }
});