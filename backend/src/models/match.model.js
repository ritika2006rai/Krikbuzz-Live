import mongoose from "mongoose";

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
        }
    },
    { _id: false }
);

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
            default: 1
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