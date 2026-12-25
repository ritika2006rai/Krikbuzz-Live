import express from "express";

import {
    getMatches,
    getMatchById,
    getMatchBalls,
    simulateMatch
} from "../controllers/match.controller.js";

import {
    createPrediction,
    getMyPredictions
} from "../controllers/prediction.controller.js";

import {
    getLeaderboard
} from "../controllers/leaderboard.controller.js";

import {
    authenticate,
    adminOnly
} from "../middleware/auth.middleware.js";
import {
    sendMessage,
    getChatHistory
} from "../controllers/chat.controller.js";

import {
    chatRateLimit
} from "../middleware/chatRateLimit.js";
import { askQuestion } from "../controllers/ask.controller.js";
import { askRateLimit } from "../middleware/askRateLimit.js";

const router = express.Router();

// Match routes
router.get("/", getMatches);

router.get("/:id", getMatchById);

router.get("/:id/balls", getMatchBalls);

// Prediction routes
router.post(
    "/:id/predictions",
    authenticate,
    createPrediction
);

router.get(
    "/:id/predictions/me",
    authenticate,
    getMyPredictions
);

// Leaderboard route
router.get(
    "/:id/leaderboard",
    getLeaderboard
);

// Admin route
router.post(
    "/:id/simulate",
    authenticate,
    adminOnly,
    simulateMatch
);
router.post(
    "/:id/chat",
    authenticate,
    chatRateLimit,
    sendMessage
);

router.get(
    "/:id/chat",
    authenticate,
    getChatHistory
);
router.post(
    "/:id/ask",
    authenticate,
    askRateLimit,
    askQuestion
);

export default router;
// Chat routes
