import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Activity } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function AuthPage({ mode }) {

    const isSignup = mode === "signup";

    const { login, signup } = useAuth();

    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event) => {

        event.preventDefault();

        setError("");
        setLoading(true);

        try {

            if (isSignup) {
                await signup({ name, email, password });
            } else {
                await login({ email, password });
            }

            navigate("/", { replace: true });

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Something went wrong"
            );

        } finally {
            setLoading(false);
        }
    };

    return (

        <div className="min-h-[85vh] flex items-center justify-center p-6">

            <div className="w-full max-w-md bg-slate-800 border border-slate-700 rounded-2xl p-8 shadow-xl">

                <Activity className="text-lime-400 mx-auto mb-4" size={42} />

                <h2 className="text-3xl font-bold text-center">

                    {isSignup ? "Create Account" : "Welcome Back"}

                </h2>

                {error && (
                    <p role="alert" className="bg-red-500/10 text-red-400 p-3 rounded-lg mt-5">
                        {error}
                    </p>
                )}

                <form onSubmit={handleSubmit} className="space-y-5 mt-8">

                    {isSignup && (
                        <div>
                            <label htmlFor="name">Name</label>
                            <input
                                id="name"
                                type="text"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                required
                                autoComplete="name"
                                placeholder="Enter display name"
                                className="w-full mt-2 bg-slate-900 border border-slate-700 rounded-lg p-3 outline-none focus:border-lime-400"
                            />
                        </div>
                    )}

                    <div>
                        <label htmlFor="email">Email</label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                            autoComplete="email"
                            placeholder="Enter email"
                            className="w-full mt-2 bg-slate-900 border border-slate-700 rounded-lg p-3 outline-none focus:border-lime-400"
                        />
                    </div>

                    <div>
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            required
                            minLength={isSignup ? 8 : undefined}
                            autoComplete={isSignup ? "new-password" : "current-password"}
                            placeholder="Enter password"
                            className="w-full mt-2 bg-slate-900 border border-slate-700 rounded-lg p-3 outline-none focus:border-lime-400"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-lime-400 hover:bg-lime-300 text-slate-950 font-bold py-3 rounded-lg disabled:opacity-50"
                    >
                        {loading
                            ? "Please wait..."
                            : isSignup ? "Sign Up" : "Login"}
                    </button>

                </form>

                <p className="text-center text-slate-400 mt-6">

                    {isSignup
                        ? "Already have an account? "
                        : "Don't have an account? "}

                    <Link
                        to={isSignup ? "/login" : "/signup"}
                        className="text-lime-400 font-semibold"
                    >
                        {isSignup ? "Login" : "Sign Up"}
                    </Link>

                </p>

            </div>

        </div>
    );
}

export default AuthPage;