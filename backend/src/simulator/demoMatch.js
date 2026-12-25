import Match from "../models/match.model.js";

export const initializeDemoMatch = async () => {

    const match = await Match.findOneAndUpdate(
        { matchId: "demo" },

        {
            $setOnInsert: {
                matchId: "demo",

                title: "India vs Australia",

                teamA: "India",

                teamB: "Australia",

                venue: "Demo Stadium",

                format: "T20",

                totalOvers: 20,

                status: "live",

                currentInnings: 1,

                innings: [
                    {
                        battingTeam: "India",
                        bowlingTeam: "Australia",
                        runs: 0,
                        wickets: 0,
                        legalBalls: 0,
                        completed: false
                    },
                    {
                        battingTeam: "Australia",
                        bowlingTeam: "India",
                        runs: 0,
                        wickets: 0,
                        legalBalls: 0,
                        completed: false
                    }
                ],

                lastSeq: 0,

                cycle: 1,

                target: null,

                winner: null,

                isDemo: true
            }
        },

        {
            upsert: true,
            returnDocument: "after",
            runValidators: true
        }
    );

    console.log("Demo Match Ready:", match.matchId);

    return match;
};