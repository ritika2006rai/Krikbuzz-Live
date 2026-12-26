import {
    Radio,
    Trophy,
    MapPin,
    Activity,
    Sparkles,
    MessageCircle
} from "lucide-react";

import { Link } from "react-router-dom";
import useLiveMatch from "../hooks/useLiveMatch";
import PlayerScorecard from "../components/PlayerScorecard.jsx";


function Home() {

    const {
        match,
        balls,
        connection,
        error
    } = useLiveMatch("demo");

    if (!match) {

        return (
            <div className="text-center p-16">

                <Activity
                    className="mx-auto text-lime-400 mb-4 animate-pulse"
                    size={40}
                />

                {error || "Loading match..."}

            </div>
        );
    }

    const currentBalls = balls.filter(
        (ball) => ball.cycle === match.cycle
    );

    return (

        <main className="max-w-7xl mx-auto px-4 py-8 space-y-6">

            {/* Page Header */}

            <div className="flex flex-wrap justify-between items-center gap-4">

                <div>

                    <h1 className="text-4xl font-bold">
                        Match <span className="text-lime-400">Center</span>
                    </h1>

                    <p className="text-slate-400 mt-2">
                        Simulated cricket scores and commentary
                    </p>

                </div>

                <div className="flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-full">

                    <Radio
                        size={18}
                        className={
                            connection === "Connected"
                                ? "text-lime-400"
                                : "text-yellow-400"
                        }
                    />

                    {connection}

                </div>

            </div>

            {error && (
                <p className="text-red-400">{error}</p>
            )}

            {/* Main Scoreboard */}

            <section className="bg-linear-to-br from-slate-800 to-slate-950 border border-slate-700 rounded-3xl p-6 md:p-8">

                <div className="flex flex-wrap justify-between items-center gap-3">

                    <span className={`px-4 py-1 rounded-full font-bold text-sm ${match.status === "live"
                            ? "bg-red-500/15 text-red-400"
                            : "bg-slate-700 text-white"
                        }`}>

                        {match.status.toUpperCase()}

                    </span>

                    <span className="text-slate-400">
                        DEMO | {match.format}
                    </span>

                </div>

                <h2 className="text-2xl md:text-3xl font-bold mt-5">
                    {match.title}
                </h2>

                <p className="flex items-center gap-2 text-slate-400 mt-2">

                    <MapPin size={16} />

                    {match.venue}

                </p>

                <div className="grid md:grid-cols-2 gap-5 mt-8">

                    {match.innings.map((innings, index) => (

                        <div
                            key={index}
                            className="bg-slate-900/80 border border-slate-700 rounded-2xl p-6"
                        >

                            <div className="flex justify-between items-center mb-5">

                                <h3 className="text-xl font-bold">
                                    {innings.battingTeam}
                                </h3>

                                {match.currentInnings === index + 1 &&
                                    match.status === "live" && (

                                        <span className="text-xs text-lime-400 bg-lime-400/10 px-3 py-1 rounded-full">
                                            Batting
                                        </span>

                                    )}

                            </div>

                            <h2 className="text-5xl font-extrabold text-lime-400">
                                {innings.runs}/{innings.wickets}
                            </h2>

                            <div className="grid grid-cols-2 gap-4 mt-6">

                                <div>

                                    <p className="text-slate-400 text-sm">
                                        Overs
                                    </p>

                                    <p className="text-xl font-bold">
                                        {innings.overs}
                                    </p>

                                </div>

                                <div>

                                    <p className="text-slate-400 text-sm">
                                        Run Rate
                                    </p>

                                    <p className="text-xl font-bold">
                                        {innings.runRate}
                                    </p>

                                </div>

                            </div>

                        </div>

                    ))}

                </div>

                {match.target != null && (

                    <div className="mt-5 bg-lime-400/10 text-lime-400 p-4 rounded-xl">

                        Target: {match.target} runs

                    </div>

                )}

                {match.winner && (

                    <div className="flex gap-3 items-center mt-5 bg-yellow-400/10 text-yellow-400 p-4 rounded-xl">

                        <Trophy />

                        {match.winner === "Tie"
                            ? "Match tied"
                            : `Winner: ${match.winner}`}

                    </div>

                )}

            </section>

            {/* Commentary and Features */}

            <div className="grid lg:grid-cols-3 gap-6">

                <section className="lg:col-span-2 bg-slate-800 border border-slate-700 rounded-2xl p-5">

                    <h2 className="flex items-center gap-3 text-2xl font-bold mb-5">

                        <Activity className="text-lime-400" />

                        Live Commentary

                    </h2>

                    <div className="max-h-125 overflow-y-auto space-y-3">

                        {currentBalls.length === 0 && (
                            <p className="text-slate-400">
                                Waiting for deliveries...
                            </p>
                        )}

                        {currentBalls.map((ball) => (

                            <div
                                key={ball.seq}
                                className="flex items-start gap-4 bg-slate-900 rounded-xl p-4"
                            >

                                <div className={`shrink-0 w-12 h-12 rounded-xl flex items-center justify-center font-bold ${ball.isWicket
                                        ? "bg-red-500/20 text-red-400"
                                        : "bg-lime-400/10 text-lime-400"
                                    }`}>

                                    {ball.isWicket
                                        ? "W"
                                        : ball.extraType === "wide"
                                            ? "WD"
                                            : ball.extraType === "no-ball"
                                                ? "NB"
                                                : ball.runs + ball.extras}

                                </div>

                                <div>

                                    <p className="text-sm text-slate-400">
                                        {ball.over}.{ball.ball}
                                        {" · "}
                                        {ball.battingTeam}
                                    </p>

                                    <p className="mt-1 font-medium">

                                        {ball.aiCommentary ||
                                            ball.commentary}

                                    </p>

                                    {ball.aiCommentary && (

                                        <span className="flex items-center gap-1 text-purple-400 text-xs mt-2">

                                            <Sparkles size={12} />

                                            AI Commentary

                                        </span>

                                    )}

                                </div>

                            </div>

                        ))}

                    </div>

                </section>
                <PlayerScorecard match={match} />
                {/* Side Panel */}

                <aside className="space-y-5">

                    <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">

                        <Sparkles
                            className="text-purple-400 mb-4"
                            size={32}
                        />

                        <h3 className="text-xl font-bold">
                            Ask Cricket AI
                        </h3>

                        <p className="text-slate-400 my-3">
                            Ask questions about the current match.
                        </p>

                        <Link
                            to="/ask"
                            className="block text-center bg-purple-500 hover:bg-purple-600 py-3 rounded-xl font-bold"
                        >
                            Ask AI
                        </Link>

                    </div>

                    <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">

                        <MessageCircle
                            className="text-lime-400 mb-4"
                            size={32}
                        />

                        <h3 className="text-xl font-bold">
                            Fan Chat
                        </h3>

                        <p className="text-slate-400 my-3">
                            Discuss the match with cricket fans.
                        </p>

                        <Link
                            to="/chat"
                            className="block text-center bg-lime-400 hover:bg-lime-500 text-black py-3 rounded-xl font-bold"
                        >
                            Join Chat
                        </Link>

                    </div>

                </aside>

            </div>

        </main>
    );
}

export default Home;