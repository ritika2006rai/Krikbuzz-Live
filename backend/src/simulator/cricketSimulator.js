import Match from "../models/match.model.js";
import Ball from "../models/ball.model.js";
import eventBus from "../services/eventBus.js";
import {
    settleOverPredictions
} from "../services/prediction.service.js";
import { generateAICommentary } from "../services/commentary.service.js";
import {
    getDeliveryPlayers,
    updatePlayerStats,
    resetPlayerStats
} from "./playerStats.js";

// Prevent overlapping simulator operations
let isRunning = false;
let timer = null;

// Simulated delivery outcomes
const outcomes = [
    { runs: 0, extras: 0, extraType: "none", isLegal: true, isWicket: false, commentary: "Dot ball." },

    { runs: 1, extras: 0, extraType: "none", isLegal: true, isWicket: false, commentary: "A quick single." },

    { runs: 2, extras: 0, extraType: "none", isLegal: true, isWicket: false, commentary: "Two runs scored." },

    { runs: 3, extras: 0, extraType: "none", isLegal: true, isWicket: false, commentary: "Three runs scored." },

    { runs: 4, extras: 0, extraType: "none", isLegal: true, isWicket: false, commentary: "Excellent shot! Four runs." },

    { runs: 6, extras: 0, extraType: "none", isLegal: true, isWicket: false, commentary: "A brilliant six!" },

    { runs: 0, extras: 1, extraType: "wide", isLegal: false, isWicket: false, commentary: "Wide ball. One extra run." },

    { runs: 0, extras: 1, extraType: "no-ball", isLegal: false, isWicket: false, commentary: "No-ball. One extra run." },

    { runs: 0, extras: 0, extraType: "none", isLegal: true, isWicket: true, commentary: "Wicket! The batter is dismissed." }
];

// Generate random delivery
const generateOutcome = () => {
    const weights = [25, 30, 12, 3, 14, 6, 3, 2, 5];

    let random = Math.random() * 100;

    for (let i = 0; i < outcomes.length; i++) {
        random -= weights[i];

        if (random < 0) {
            return outcomes[i];
        }
    }

    return outcomes[0];
};

// Reset completed demo match
const resetMatch = (match) => {

    match.cycle += 1;
    match.currentInnings = 1;
    match.status = "live";
    match.target = null;
    match.winner = null;

    for (const innings of match.innings) {
        innings.runs = 0;
        innings.wickets = 0;
        innings.legalBalls = 0;
        innings.completed = false;

        resetPlayerStats(innings);
    }

    // Do not reset lastSeq
};
const recoverPendingBall = async (match) => {

    const latestBall = await Ball.findOne({
        matchId: match.matchId
    }).sort({ seq: -1 }).lean();

    if (latestBall && latestBall.seq === match.lastSeq) {
        return;
    }

    if (!latestBall && match.lastSeq === 0) {
        return;
    }

    if (!latestBall || latestBall.seq !== match.lastSeq + 1) {
        throw new Error("Unexpected sequence mismatch");
    }

    if (
        latestBall.cycle === match.cycle + 1 &&
        match.status === "completed"
    ) {
        resetMatch(match);
    }

    if (
        latestBall.cycle !== match.cycle ||
        latestBall.innings !== match.currentInnings
    ) {
        throw new Error("Unexpected match state mismatch");
    }

    const innings = match.innings[latestBall.innings - 1];

    const deliveryPlayers = getDeliveryPlayers(innings);

    // Recover team score
    innings.runs = latestBall.totalRuns;
    innings.wickets = latestBall.totalWickets;
    innings.legalBalls = latestBall.legalBalls;

    // Recover individual player statistics
    if (
        deliveryPlayers &&
        deliveryPlayers.batter === latestBall.batter &&
        deliveryPlayers.bowler === latestBall.bowler
    ) {
        updatePlayerStats(innings, latestBall);

    } else if (innings.playerStatsReady) {

        // Do not display inconsistent player statistics
        resetPlayerStats(innings);
    }

    match.lastSeq = latestBall.seq;

    const finished =
        innings.legalBalls >= match.totalOvers * 6 ||
        innings.wickets >= 10;

    const targetReached =
        latestBall.innings === 2 &&
        innings.runs >= match.target;

    if (finished || targetReached) {

        innings.completed = true;

        if (latestBall.innings === 1) {

            match.target = innings.runs + 1;
            match.currentInnings = 2;

        } else {

            match.status = "completed";

            const first = match.innings[0].runs;
            const second = match.innings[1].runs;

            match.winner =
                second > first ? match.teamB :
                first > second ? match.teamA : "Tie";
        }
    }

    await match.save();

    eventBus.emit("ball", latestBall);

    console.log("Recovered ball:", latestBall.seq);
};
// Generate and save one delivery
export const simulateBall = async () => {

    if (isRunning) {
        return null;
    }

    isRunning = true;

    try {

        const match = await Match.findOne({
            matchId: "demo"
        });

        if (!match) {
            throw new Error("Demo match not found");
        }
        await recoverPendingBall(match);
        // Start next cycle after match completion
        if (match.status === "completed") {
            resetMatch(match);
        }

        const inningsNumber = match.currentInnings;

        const innings = match.innings[inningsNumber - 1];

        // Calculate current delivery position
        const over = Math.floor(innings.legalBalls / 6);

        const ballNumber = (innings.legalBalls % 6) + 1;

        const outcome = generateOutcome();
        const deliveryPlayers = getDeliveryPlayers(innings);

        // Update score
        innings.runs += outcome.runs + outcome.extras;

        if (outcome.isWicket) {
            innings.wickets += 1;
        }

        if (outcome.isLegal) {
            innings.legalBalls += 1;
        }

        // Increment sequence number
        match.lastSeq += 1;
        updatePlayerStats(innings, outcome);
        // Save delivery
        const ball = await Ball.create({

            matchId: match.matchId,

            seq: match.lastSeq,

            cycle: match.cycle,

            innings: inningsNumber,

            over,

            ball: ballNumber,

            battingTeam: innings.battingTeam,

            batter: deliveryPlayers?.batter || `${innings.battingTeam} Batter`,

            bowler: deliveryPlayers?.bowler || `${innings.bowlingTeam} Bowler`,

            runs: outcome.runs,

            extras: outcome.extras,

            extraType: outcome.extraType,

            isLegal: outcome.isLegal,

            isWicket: outcome.isWicket,

            wicketType: outcome.isWicket ? "bowled" : null,

            totalRuns: innings.runs,

            totalWickets: innings.wickets,

            legalBalls: innings.legalBalls,

            commentary: outcome.commentary
        });

        // Check innings completion
        const inningsFinished =
            innings.legalBalls >= match.totalOvers * 6 ||
            innings.wickets >= 10;

        const targetReached =
            inningsNumber === 2 &&
            innings.runs >= match.target;

        if (inningsFinished || targetReached) {

            innings.completed = true;

            if (inningsNumber === 1) {

                match.target = innings.runs + 1;

                match.currentInnings = 2;

                console.log("First innings completed");

            } else {

                match.status = "completed";

                const firstScore = match.innings[0].runs;

                const secondScore = match.innings[1].runs;

                if (secondScore > firstScore) {
                    match.winner = match.teamB;
                } else if (firstScore > secondScore) {
                    match.winner = match.teamA;
                } else {
                    match.winner = "Tie";
                }

                console.log("Match completed:", match.winner);
            }
        }

        await match.save();

        eventBus.emit("ball", ball.toObject());
        // Generate AI commentary without blocking live match
        void generateAICommentary(ball.toObject());

        // Automatic prediction points calculation
        if (
            ball.isLegal &&
            ball.legalBalls > 0 &&
            ball.legalBalls % 6 === 0
        ) {
            try {

                await settleOverPredictions(
                    ball.matchId,
                    ball.cycle,
                    ball.innings,
                    ball.over
                );

            } catch (error) {

                console.error(
                    "Prediction settlement error:",
                    error.message
                );
            }
        }

        console.log(
            `[Ball ${ball.seq}] ${ball.battingTeam} ${ball.totalRuns}/${ball.totalWickets} - ${ball.commentary}`
        );

        return ball;


    } catch (error) {

        console.error("Simulator error:", error.message);

        return null;

    } finally {

        isRunning = false;
    }
};

// Start automatic simulator
export const startSimulator = () => {

    if (timer) {
        return;
    }

    console.log("Cricket Simulator Started");

    timer = setInterval(() => {
        void simulateBall();
    }, 2000);
};

// Stop automatic simulator
export const stopSimulator = () => {

    if (timer) {
        clearInterval(timer);
        timer = null;
    }
};