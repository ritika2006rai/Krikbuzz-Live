import Prediction from "../models/prediction.model.js";
import Ball from "../models/ball.model.js";

// Convert actual runs into a bucket
export const getBucket = (runs) => {

    if (runs <= 5) {
        return "0-5";
    }

    if (runs <= 10) {
        return "6-10";
    }

    return "11+";
};


// Calculate prediction points
export const calculatePoints = (
    predictedBucket,
    actualBucket
) => {

    const buckets = ["0-5", "6-10", "11+"];

    const predictedIndex =
        buckets.indexOf(predictedBucket);

    const actualIndex =
        buckets.indexOf(actualBucket);

    if (predictedIndex === -1 || actualIndex === -1) {
        return 0;
    }

    const difference = Math.abs(
        predictedIndex - actualIndex
    );

    if (difference === 0) {
        return 10;
    }

    if (difference === 1) {
        return 3;
    }

    return 0;
};


// Settle predictions after over completion
export const settleOverPredictions = async (
    matchId,
    cycle,
    innings,
    over
) => {

    const balls = await Ball.find({

        matchId,
        cycle,
        innings,
        over

    }).sort({ seq: 1 }).lean();

    // Count legal deliveries
    const legalBalls = balls.filter(
        ball => ball.isLegal
    ).length;

    // Do not settle incomplete overs
    if (legalBalls < 6) {
        return;
    }

    // Calculate total over runs
    const actualRuns = balls.reduce(
        (total, ball) =>
            total + ball.runs + ball.extras,
        0
    );

    const actualBucket = getBucket(actualRuns);

    const predictions = await Prediction.find({

        matchId,
        cycle,
        innings,
        over,
        status: "pending"

    });

    for (const prediction of predictions) {

        const points = calculatePoints(
            prediction.bucket,
            actualBucket
        );

        await Prediction.updateOne({

            _id: prediction._id,
            status: "pending"

        }, {

            $set: {
                actualRuns,
                actualBucket,
                points,
                status: "settled"
            }

        });
    }

    console.log(
        `Over ${over + 1} settled: ${actualRuns} runs`
    );
};