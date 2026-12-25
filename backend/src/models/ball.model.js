import mongoose from "mongoose";

const ballSchema = new mongoose.Schema(
    {
        matchId: {
            type: String,
            required: true
        },

        seq: {
            type: Number,
            required: true,
            min: 1
        },

        cycle: {
            type: Number,
            default: 1,
            min: 1
        },

        innings: {
            type: Number,
            required: true,
            min: 1,
            max: 2
        },

        over: {
            type: Number,
            required: true,
            min: 0
        },

        ball: {
            type: Number,
            required: true,
            min: 1,
            max: 6
        },

        battingTeam: {
            type: String,
            required: true
        },

        batter: {
            type: String,
            required: true
        },

        bowler: {
            type: String,
            required: true
        },

        runs: {
            type: Number,
            default: 0,
            min: 0
        },

        extras: {
            type: Number,
            default: 0,
            min: 0
        },

        extraType: {
            type: String,
            enum: ["none", "wide", "no-ball", "bye", "leg-bye"],
            default: "none"
        },

        isLegal: {
            type: Boolean,
            default: true
        },

        isWicket: {
            type: Boolean,
            default: false
        },

        wicketType: {
            type: String,
            default: null
        },

        totalRuns: {
            type: Number,
            required: true,
            min: 0
        },

        totalWickets: {
            type: Number,
            required: true,
            min: 0,
            max: 10
        },

        legalBalls: {
            type: Number,
            required: true,
            min: 0
        },

        commentary: {
            type: String,
            default: ""
        },

        aiCommentary: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

// Unique sequence number for every match
ballSchema.index(
    { matchId: 1, seq: 1 },
    { unique: true }
);

// Index for innings and over-based queries
ballSchema.index({
    matchId: 1,
    cycle: 1,
    innings: 1,
    over: 1
});

const Ball = mongoose.model("Ball", ballSchema);

export default Ball;