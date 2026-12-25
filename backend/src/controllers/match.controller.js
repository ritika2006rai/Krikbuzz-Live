import Match from "../models/match.model.js";
import Ball from "../models/ball.model.js";

import {
    simulateBall
} from "../simulator/cricketSimulator.js";

// Format match scoreboard
const formatMatch = (match) => {

    const data = match.toObject();

    return {
        ...data,

        innings: data.innings.map((innings) => ({

            ...innings,

            overs: `${Math.floor(innings.legalBalls / 6)}.${innings.legalBalls % 6}`,

            runRate: innings.legalBalls > 0
                ? Number(
                    ((innings.runs * 6) / innings.legalBalls).toFixed(2)
                )
                : 0
        }))
    };
};

// GET all matches
export const getMatches = async (req, res) => {

    try {

        const matches = await Match.find()
            .sort({ createdAt: -1 });

        res.status(200).json({
            matches: matches.map(formatMatch)
        });

    } catch (error) {

        console.error("Get matches error:", error.message);

        res.status(500).json({
            message: "Unable to fetch matches"
        });
    }
};

// GET single match
export const getMatchById = async (req, res) => {

    try {

        const match = await Match.findOne({
            matchId: req.params.id
        });

        if (!match) {
            return res.status(404).json({
                message: "Match not found"
            });
        }

        res.status(200).json({
            match: formatMatch(match)
        });

    } catch (error) {

        console.error("Get match error:", error.message);

        res.status(500).json({
            message: "Unable to fetch match"
        });
    }
};

// GET ball-by-ball history
export const getMatchBalls = async (req, res) => {

    try {

        const matchId = req.params.id;

        const since = Number(req.query.since ?? 0);

        if (!Number.isSafeInteger(since) || since < 0) {

            return res.status(400).json({
                message: "Invalid sequence number"
            });
        }

        const match = await Match.exists({ matchId });

        if (!match) {

            return res.status(404).json({
                message: "Match not found"
            });
        }

        const balls = await Ball.find({

            matchId,

            seq: { $gt: since }

        })
            .sort({ seq: 1 })
            .lean();

        res.status(200).json({
            balls
        });

    } catch (error) {

        console.error("Get balls error:", error.message);

        res.status(500).json({
            message: "Unable to fetch balls"
        });
    }
};

// POST simulate a delivery (Admin only)
export const simulateMatch = async (req, res) => {

    try {

        const matchId = req.params.id;

        const match = await Match.findOne({ matchId });

        if (!match) {

            return res.status(404).json({
                message: "Match not found"
            });
        }

        if (matchId !== "demo") {

            return res.status(400).json({
                message: "Simulation is available only for demo match"
            });
        }

        const ball = await simulateBall();

        if (!ball) {

            return res.status(503).json({
                message: "Simulator temporarily unavailable. Try again."
            });
        }

        res.status(200).json({
            message: "Ball simulated successfully",
            ball
        });

    } catch (error) {

        console.error("Simulation error:", error.message);

        res.status(500).json({
            message: "Unable to simulate ball"
        });
    }
};