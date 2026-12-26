const players = {
    India: [
        "Aarav Sharma",
        "Vivaan Sethi",
        "Ishaan Mehta",
        "Kabir Rao",
        "Neel Desai",
        "Rohan Bedi",
        "Dev Arora",
        "Manan Joshi",
        "Samar Khanna",
        "Aditya Verma",
        "Arjun Kapoor"
    ],

    Australia: [
        "Daniel Wilson",
        "James Walker",
        "Oliver Harris",
        "Henry Martin",
        "Jack Taylor",
        "Noah Clark",
        "Lucas Brown",
        "Liam Scott",
        "Ethan White",
        "William Green",
        "Thomas Hall"
    ]
};

export const resetPlayerStats = (innings) => {

    innings.batters = [];
    innings.bowlers = [];
    innings.strikerIndex = 0;
    innings.nonStrikerIndex = 1;
    innings.nextBatterIndex = 2;
    innings.bowlerIndex = 0;
    innings.playerStatsReady = false;
};

export const getDeliveryPlayers = (innings) => {

    if (!innings.playerStatsReady) {

        if (
            innings.runs !== 0 ||
            innings.legalBalls !== 0 ||
            innings.wickets !== 0
        ) return null;

        const battingPlayers = players[innings.battingTeam];
        const bowlingPlayers = players[innings.bowlingTeam];

        if (!battingPlayers || !bowlingPlayers) return null;

        innings.batters = battingPlayers.map(name => ({
            name
        }));

        innings.bowlers = bowlingPlayers.slice(6).map(name => ({
            name
        }));

        innings.playerStatsReady = true;
    }

    const batter = innings.batters[innings.strikerIndex];
    const bowler = innings.bowlers[innings.bowlerIndex];

    if (!batter || !bowler) return null;

    return {
        batter: batter.name,
        bowler: bowler.name
    };
};

export const updatePlayerStats = (innings, outcome) => {

    if (!innings.playerStatsReady) return;

    const batter = innings.batters[innings.strikerIndex];
    const bowler = innings.bowlers[innings.bowlerIndex];

    if (!batter || !bowler) return;

    batter.runs += outcome.runs;

    bowler.runsConceded += outcome.runs + outcome.extras;

    if (outcome.isLegal) {

        batter.balls += 1;
        bowler.legalBalls += 1;
    }

    if (outcome.runs === 4) batter.fours += 1;
    if (outcome.runs === 6) batter.sixes += 1;

    if (outcome.isWicket) {

        batter.dismissed = true;
        bowler.wickets += 1;

        if (innings.nextBatterIndex < innings.batters.length) {

            innings.strikerIndex = innings.nextBatterIndex;
            innings.nextBatterIndex += 1;
        }
    }

    const swapStrike = () => {

        [
            innings.strikerIndex,
            innings.nonStrikerIndex
        ] = [
            innings.nonStrikerIndex,
            innings.strikerIndex
        ];
    };

    // Strike rotation
    if (outcome.isLegal && outcome.runs % 2 === 1) {
        swapStrike();
    }

    // Change bowler after completing an over
    if (
        outcome.isLegal &&
        innings.legalBalls % 6 === 0 &&
        innings.wickets < 10
    ) {

        swapStrike();

        innings.bowlerIndex =
            (innings.bowlerIndex + 1) % innings.bowlers.length;
    }
};