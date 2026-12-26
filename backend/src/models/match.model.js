import mongoose from "mongoose";

// Individual batting statistics
const batterSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },

        runs: { type: Number, default: 0, min: 0 },

        balls: { type: Number, default: 0, min: 0 },

        fours: { type: Number, default: 0, min: 0 },

        sixes: { type: Number, default: 0, min: 0 },

        dismissed: { type: Boolean, default: false }
    },
    { _id: false }
);

// Individual bowling statistics
const bowlerSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },

        legalBalls: { type: Number, default: 0, min: 0 },

        runsConceded: { type: Number, default: 0, min: 0 },

        wickets: { type: Number, default: 0, min: 0 }
    },
    { _id: false }
);

// Innings schema
const inningsSchema = new mongoose.Schema(
    {
        battingTeam: {
            type: String,
            required: true
        },

        bowlingTeam: {
            type: String,
            required: true
        },

        runs: {
            type: Number,
            default: 0,
            min: 0
        },

        wickets: {
            type: Number,
            default: 0,
            min: 0,
            max: 10
        },

        legalBalls: {
            type: Number,
            default: 0,
            min: 0
        },

        completed: {
            type: Boolean,
            default: false
        },

        // Player statistics
        batters: {
            type: [batterSchema],
            default: []
        },

        bowlers: {
            type: [bowlerSchema],
            default: []
        },

        strikerIndex: {
            type: Number,
            default: 0
        },

        nonStrikerIndex: {
            type: Number,
            default: 1
        },

        nextBatterIndex: {
            type: Number,
            default: 2
        },

        bowlerIndex: {
            type: Number,
            default: 0
        },

        playerStatsReady: {
            type: Boolean,
            default: false
        }
    },
    { _id: false }
);

// Main match schema
const matchSchema = new mongoose.Schema(
    {
        matchId: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        title: {
            type: String,
            required: true
        },

        teamA: {
            type: String,
            required: true
        },

        teamB: {
            type: String,
            required: true
        },

        venue: {
            type: String,
            default: "Demo Stadium"
        },

        format: {
            type: String,
            enum: ["T20", "ODI", "TEST"],
            default: "T20"
        },

        totalOvers: {
            type: Number,
            default: 20,
            min: 1
        },

        status: {
            type: String,
            enum: ["upcoming", "live", "completed"],
            default: "upcoming"
        },

        currentInnings: {
            type: Number,
            default: 1,
            min: 1
        },

        innings: {
            type: [inningsSchema],
            default: []
        },

        lastSeq: {
            type: Number,
            default: 0,
            min: 0
        },

        cycle: {
            type: Number,
            default: 1,
            min: 0
        },

        target: {
            type: Number,
            default: null
        },

        winner: {
            type: String,
            default: null
        },

        isDemo: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

const Match = mongoose.model("Match", matchSchema);

export default Match;