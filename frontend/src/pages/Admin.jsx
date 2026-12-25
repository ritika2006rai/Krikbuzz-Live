import { useEffect, useState } from "react";
import { ShieldCheck, Activity, RefreshCw } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function Admin() {

    const { user, token } = useAuth();

    const [match, setMatch] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [refresh, setRefresh] = useState(0);

    useEffect(() => {

        if (!token || user?.role !== "admin") return;

        let active = true;

        const fetchDashboard = async () => {

            setLoading(true);
            setError("");

            try {

                // Verify admin access
                await api.get("/admin/test", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                // Fetch demo match
                const response = await api.get(
                    "/matches/demo"
                );

                if (active) {
                    setMatch(response.data.match);
                }

            } catch (err) {

                if (active) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load dashboard"
                    );
                }

            } finally {

                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchDashboard();

        return () => {
            active = false;
        };

    }, [token, user?.role, refresh]);

    if (!user || user.role !== "admin") {

        return (

            <div className="p-10 text-center">

                <h1 className="text-3xl font-bold text-red-400">
                    Access Denied
                </h1>

                <p className="mt-3">
                    Admin account required.
                </p>

            </div>
        );
    }

    return (

        <main className="max-w-7xl mx-auto p-6">

            <div className="flex justify-between items-center mb-6">

                <h1 className="text-3xl font-bold flex gap-3 items-center">

                    <ShieldCheck className="text-lime-400" />

                    Admin Dashboard

                </h1>

                <button
                    onClick={() => setRefresh(prev => prev + 1)}
                    className="bg-lime-400 text-black p-3 rounded-lg"
                    aria-label="Refresh dashboard"
                >
                    <RefreshCw size={20} />
                </button>

            </div>

            {loading && <p>Loading dashboard...</p>}

            {error && <p className="text-red-400">{error}</p>}

            {!loading && !error && match && (

                <>

                    <div className="grid md:grid-cols-3 gap-5">

                        <div className="bg-slate-800 p-6 rounded-xl">

                            <p className="text-slate-400">
                                Match Status
                            </p>

                            <h2 className="text-2xl font-bold text-lime-400 mt-2">
                                {match.status}
                            </h2>

                        </div>

                        <div className="bg-slate-800 p-6 rounded-xl">

                            <p className="text-slate-400">
                                Total Deliveries
                            </p>

                            <h2 className="text-2xl font-bold mt-2">
                                {match.lastSeq}
                            </h2>

                        </div>

                        <div className="bg-slate-800 p-6 rounded-xl">

                            <p className="text-slate-400">
                                Current Innings
                            </p>

                            <h2 className="text-2xl font-bold mt-2">
                                {match.currentInnings}
                            </h2>

                        </div>

                    </div>

                    <div className="bg-slate-800 rounded-xl p-6 mt-6">

                        <h2 className="text-xl font-bold flex gap-3 mb-5">

                            <Activity className="text-lime-400" />

                            {match.title}

                        </h2>

                        {match.innings.map((innings, index) => (

                            <div
                                key={index}
                                className="flex justify-between border-b border-slate-700 py-4"
                            >

                                <span>{innings.battingTeam}</span>

                                <span className="font-bold">

                                    {innings.runs}/{innings.wickets}

                                    {" "}({innings.overs} overs)

                                </span>

                            </div>

                        ))}

                    </div>

                </>

            )}

        </main>
    );
}

export default Admin;