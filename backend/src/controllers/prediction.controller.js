import Prediction from "../models/prediction.model.js";
import Match from "../models/match.model.js";
import Ball from "../models/ball.model.js";

// Submit prediction
export const createPrediction = async (req, res) => {

    try {

        const matchId = req.params.id;

        const userId = req.user._id;

        const { innings, over, bucket } = req.body;

        // Only fans can submit predictions
        if (req.user.role !== "fan") {

            return res.status(403).json({
                message: "Only fans can submit predictions"
            });
        }

        // Validate innings
        if (![1, 2].includes(innings)) {

            return res.status(400).json({
                message: "Invalid innings"
            });
        }

        // Validate over
        if (!Number.isInteger(over) || over < 0) {

            return res.status(400).json({
                message: "Invalid over number"
            });
        }

        // Validate prediction bucket
        const validBuckets = ["0-5", "6-10", "11+"];

        if (!validBuckets.includes(bucket)) {

            return res.status(400).json({
                message: "Invalid prediction bucket"
            });
        }

        // Find match
        const match = await Match.findOne({
            matchId
        });

        if (!match) {

            return res.status(404).json({
                message: "Match not found"
            });
        }

        // Check match status
        if (match.status !== "live") {

            return res.status(409).json({
                message: "Match is not live"
            });
        }

        // Validate over limit
        if (over >= match.totalOvers) {

            return res.status(400).json({
                message: "Over exceeds match limit"
            });
        }

        // Check innings
        if (innings !== match.currentInnings) {

            return res.status(409).json({
                message: "Predictions are allowed only for the current innings"
            });
        }

        const currentInnings =
            match.innings[innings - 1];

        const currentOver = Math.floor(
            currentInnings.legalBalls / 6
        );

        // Allow current or next over
        if (over < currentOver || over > currentOver + 1) {

            return res.status(409).json({
                message: "Select the current or upcoming over"
            });
        }

        // Check whether over has already started
        const overStarted = await Ball.exists({

            matchId,

            cycle: match.cycle,

            innings,

            over
        });

        if (overStarted) {

            return res.status(409).json({
                message: "Prediction locked. Over has already started."
            });
        }

        // Check duplicate prediction
        const existingPrediction =
            await Prediction.findOne({

                userId,

                matchId,

                cycle: match.cycle,

                innings,

                over
            });

        if (existingPrediction) {

            return res.status(409).json({
                message: "You have already predicted this over"
            });
        }

        // Save prediction
        const prediction = await Prediction.create({

            userId,

            matchId,

            cycle: match.cycle,

            innings,

            over,

            bucket,

            points: 0,

            status: "pending"
        });

        res.status(201).json({

            message: "Prediction submitted successfully",

            prediction
        });

    } catch (error) {

        if (error.code === 11000) {

            return res.status(409).json({
                message: "Duplicate prediction is not allowed"
            });
        }

        console.error(
            "Prediction error:",
            error.message
        );

        res.status(500).json({
            message: "Unable to submit prediction"
        });
    }
};


// Get logged-in fan's predictions
export const getMyPredictions = async (req, res) => {

    try {

        const predictions = await Prediction.find({

            userId: req.user._id,

            matchId: req.params.id

        }).sort({ createdAt: -1 });

        res.status(200).json({
            predictions
        });

    } catch (error) {

        console.error(
            "Get predictions error:",
            error.message
        );

        res.status(500).json({
            message: "Unable to fetch predictions"
        });
    }
};