import { Link } from "react-router-dom";
import { Activity, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Navbar() {

    const { user, logout } = useAuth();

    return (

        <nav className="bg-slate-950 border-b border-slate-800">

            <div className="max-w-7xl mx-auto px-5 py-4 flex flex-wrap items-center justify-between gap-4">

                <Link
                    to="/"
                    className="flex items-center gap-3"
                >
                    <Activity className="text-lime-400" />

                    <span className="text-2xl font-bold">
                        Krikbuzz
                        <span className="text-lime-400"> Live</span>
                    </span>

                </Link>

                <div className="flex flex-wrap items-center gap-4">

                    {/* Home Link */}
                    <Link
                        to="/"
                        className="text-slate-300 hover:text-lime-400"
                    >
                        Home
                    </Link>

                    {/* Fan Chat Link */}
                    <Link
                        to="/chat"
                        className="text-slate-300 hover:text-lime-400"
                    >
                        Fan Chat
                    </Link>
                    <Link
                        to="/ask"
                        className="text-slate-300 hover:text-lime-400"
                    >
                        Ask AI
                    </Link>
                    {user?.role === "admin" && (

                        <Link
                            to="/admin"
                            className="text-lime-400 font-semibold"
                        >
                            Admin Dashboard
                        </Link>

                    )}
                    {user ? (

                        <>
                            <span className="text-lime-400">
                                {user.name}
                            </span>

                            <button
                                onClick={logout}
                                className="flex items-center gap-2 bg-red-500/15 text-red-400 px-4 py-2 rounded-lg"
                            >
                                <LogOut size={16} />
                                Logout
                            </button>
                        </>

                    ) : (

                        <>
                            <Link to="/login">
                                Login
                            </Link>

                            <Link
                                to="/signup"
                                className="bg-lime-400 text-slate-950 font-semibold px-4 py-2 rounded-lg"
                            >
                                Sign Up
                            </Link>
                        </>

                    )}

                </div>

            </div>

        </nav>
    );
}

export default Navbar;