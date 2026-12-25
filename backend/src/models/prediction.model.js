import mongoose from "mongoose";

const predictionSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    matchId: {
        type: String,
        required: true
    },

    cycle: {
        type: Number,
        required: true,
        min: 1
    },

    innings: {
        type: Number,
        enum: [1, 2],
        required: true
    },

    over: {
        type: Number,
        required: true,
        min: 0,
        max: 19,
        validate: Number.isInteger
    },

    bucket: {
        type: String,
        enum: ["0-5", "6-10", "11+"],
        required: true
    },

    actualRuns: {
        type: Number,
        default: null
    },

    actualBucket: {
        type: String,
        enum: ["0-5", "6-10", "11+", null],
        default: null
    },

    points: {
        type: Number,
        enum: [0, 3, 10],
        default: 0
    },

    status: {
        type: String,
        enum: ["pending", "settled", "cancelled"],
        default: "pending"
    }

}, {
    timestamps: true
});

// Prevent duplicate predictions
predictionSchema.index({

    userId: 1,
    matchId: 1,
    cycle: 1,
    innings: 1,
    over: 1

}, {
    unique: true
});

// Index for finding pending predictions
predictionSchema.index({

    matchId: 1,
    cycle: 1,
    innings: 1,
    over: 1,
    status: 1
});

// Index for leaderboard
predictionSchema.index({
    matchId: 1,
    userId: 1
});

const Prediction = mongoose.model(
    "Prediction",
    predictionSchema
);

export default Prediction;