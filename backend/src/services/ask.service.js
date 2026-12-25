import Match from "../models/match.model.js";

export const askMatch = async (matchId, question) => {

    const match = await Match.findOne({
        matchId
    }).lean();

    if (!match) {
        return null;
    }

    const query = question.toLowerCase().trim();

    const innings = match.innings[
        match.currentInnings - 1
    ];

    const overs =
        `${Math.floor(innings.legalBalls / 6)}.${innings.legalBalls % 6}`;

    const runRate = innings.legalBalls > 0
        ? ((innings.runs * 6) / innings.legalBalls).toFixed(2)
        : "0.00";

    // Run rate
    if (/run rate|runrate|rr/.test(query)) {

        return `Current run rate: ${runRate}`;
    }

    // Wickets
    if (/wicket/.test(query)) {

        return `${innings.battingTeam} has lost ${innings.wickets} wickets.`;
    }

    // Target
    if (/target/.test(query)) {

        return match.target != null
            ? `Target: ${match.target} runs.`
            : "Target has not been set yet.";
    }

    // Match winner
    if (/winner|who won/.test(query)) {

        return match.winner
            ? `Match result: ${match.winner}`
            : "The match result is not available yet.";
    }

    // Match summary
    if (/summary|match status/.test(query)) {

        const scores = match.innings.map(item =>
            `${item.battingTeam}: ${item.runs}/${item.wickets}`
        ).join("\n");

        return `${match.title}\n${scores}\nStatus: ${match.status}`;
    }

    // Current score
    if (/score|runs|overs/.test(query)) {

        return `${innings.battingTeam}: ${innings.runs}/${innings.wickets} in ${overs} overs.`;
    }

    return "Ask about the current score, wickets, run rate, target, match result or match summary.";
};