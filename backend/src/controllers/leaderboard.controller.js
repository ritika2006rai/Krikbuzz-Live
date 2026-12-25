import Prediction from "../models/prediction.model.js";
import Match from "../models/match.model.js";

export const getLeaderboard = async (req, res) => {

    try {

        const matchId = req.params.id;

        // Check whether match exists
        const match = await Match.exists({
            matchId
        });

        if (!match) {
            return res.status(404).json({
                message: "Match not found"
            });
        }

        const leaderboard = await Prediction.aggregate([

            // Select settled predictions
            {
                $match: {
                    matchId: matchId,
                    status: "settled"
                }
            },

            // Group predictions by user
            {
                $group: {

                    _id: "$userId",

                    totalPoints: {
                        $sum: "$points"
                    },

                    totalPredictions: {
                        $sum: 1
                    },

                    correctPredictions: {
                        $sum: {
                            $cond: [
                                { $eq: ["$points", 10] },
                                1,
                                0
                            ]
                        }
                    },

                    adjacentPredictions: {
                        $sum: {
                            $cond: [
                                { $eq: ["$points", 3] },
                                1,
                                0
                            ]
                        }
                    },

                    wrongPredictions: {
                        $sum: {
                            $cond: [
                                { $eq: ["$points", 0] },
                                1,
                                0
                            ]
                        }
                    }
                }
            },

            // Join with users collection
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "user"
                }
            },

            {
                $unwind: "$user"
            },

            // Select required fields
            {
                $project: {

                    _id: 0,

                    userId: "$_id",

                    name: "$user.name",

                    totalPoints: 1,

                    totalPredictions: 1,

                    correctPredictions: 1,

                    adjacentPredictions: 1,

                    wrongPredictions: 1
                }
            },

            // Highest points first
            {
                $sort: {
                    totalPoints: -1,
                    correctPredictions: -1,
                    userId: 1
                }
            },

            // Top 100 fans
            {
                $limit: 100
            }
        ]);

        // Assign rank
        const rankedLeaderboard = leaderboard.map(
            (user, index) => ({
                rank: index + 1,
                ...user
            })
        );

        res.status(200).json({

            matchId,

            leaderboard: rankedLeaderboard
        });

    } catch (error) {

        console.error(
            "Leaderboard error:",
            error.message
        );

        res.status(500).json({
            message: "Unable to fetch leaderboard"
        });
    }
};