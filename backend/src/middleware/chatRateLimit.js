import rateLimit from "express-rate-limit";

export const chatRateLimit = rateLimit({

    // 10-second window
    windowMs: 10 * 1000,

    // Maximum 5 requests
    limit: 5,

    // Rate limit based on authenticated user
    keyGenerator: (req) => {
        return req.user._id.toString();
    },

    standardHeaders: true,

    legacyHeaders: false,

    message: {
        message: "Too many messages. Please wait before sending again."
    }
});