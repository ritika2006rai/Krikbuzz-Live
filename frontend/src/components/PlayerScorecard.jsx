function PlayerScorecard({ match }) {

    const innings = match.innings[match.currentInnings - 1];

    if (!innings) return null;

    if (!innings.playerStatsReady) {
        return (
            <p className="text-slate-400">
                Player statistics will appear from the next tracked innings.
            </p>
        );
    }

    const striker = innings.batters[innings.strikerIndex];

    const nonStriker = innings.batters[innings.nonStrikerIndex];

    const bowler = innings.bowlers[innings.bowlerIndex];

    return (
        <section className="space-y-6">

            <h2 className="text-2xl font-bold text-lime-400">
                Demo Player Scorecard
            </h2>

            {/* Current Players */}

            {!innings.completed && (
                <div className="grid md:grid-cols-3 gap-4">

                    {striker && (
                        <div className="bg-slate-800 p-5 rounded-xl">
                            <p className="text-lime-400">Striker</p>
                            <h3 className="text-xl font-bold mt-2">
                                {striker.name}
                            </h3>
                            <p className="text-3xl mt-2">
                                {striker.runs} ({striker.balls})
                            </p>
                        </div>
                    )}

                    {nonStriker && (
                        <div className="bg-slate-800 p-5 rounded-xl">
                            <p className="text-slate-400">Non-Striker</p>
                            <h3 className="text-xl font-bold mt-2">
                                {nonStriker.name}
                            </h3>
                            <p className="text-3xl mt-2">
                                {nonStriker.runs} ({nonStriker.balls})
                            </p>
                        </div>
                    )}

                    {bowler && (
                        <div className="bg-slate-800 p-5 rounded-xl">
                            <p className="text-lime-400">Bowler</p>
                            <h3 className="text-xl font-bold mt-2">
                                {bowler.name}
                            </h3>
                            <p className="text-3xl mt-2">
                                {bowler.wickets}/{bowler.runsConceded}
                            </p>
                        </div>
                    )}

                </div>
            )}

            {/* Batting Scorecard */}

            <div className="bg-slate-800 rounded-xl p-5 overflow-x-auto">

                <h3 className="text-xl font-bold mb-4">
                    Batting — {innings.battingTeam}
                </h3>

                <table className="w-full text-left">

                    <thead className="text-slate-400">
                        <tr>
                            <th>Player</th>
                            <th>R</th>
                            <th>B</th>
                            <th>4s</th>
                            <th>6s</th>
                            <th>Status</th>
                        </tr>
                    </thead>

                    <tbody>

                        {innings.batters.map((player, index) => (

                            <tr
                                key={player.name}
                                className="border-t border-slate-700"
                            >
                                <td className="py-3">{player.name}</td>
                                <td>{player.runs}</td>
                                <td>{player.balls}</td>
                                <td>{player.fours}</td>
                                <td>{player.sixes}</td>
                                <td>
                                    {player.dismissed
                                        ? "Out"
                                        : index < innings.nextBatterIndex
                                            ? "Not out"
                                            : "Yet to bat"}
                                </td>
                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

            {/* Bowling Scorecard */}

            <div className="bg-slate-800 rounded-xl p-5 overflow-x-auto">

                <h3 className="text-xl font-bold mb-4">
                    Bowling — {innings.bowlingTeam}
                </h3>

                <table className="w-full text-left">

                    <thead className="text-slate-400">
                        <tr>
                            <th>Bowler</th>
                            <th>Overs</th>
                            <th>Runs</th>
                            <th>Wickets</th>
                        </tr>
                    </thead>

                    <tbody>

                        {innings.bowlers.map(player => (

                            <tr
                                key={player.name}
                                className="border-t border-slate-700"
                            >
                                <td className="py-3">{player.name}</td>

                                <td>
                                    {Math.floor(player.legalBalls / 6)}.
                                    {player.legalBalls % 6}
                                </td>

                                <td>{player.runsConceded}</td>

                                <td>{player.wickets}</td>
                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

        </section>
    );
}

export default PlayerScorecard;