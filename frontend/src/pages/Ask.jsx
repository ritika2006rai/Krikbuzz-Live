import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function Ask() {

    const { user, token } = useAuth();

    const [question, setQuestion] = useState("");
    const [answer, setAnswer] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const askQuestion = async (e) => {

        e.preventDefault();

        if (!question.trim() || loading) return;

        setLoading(true);
        setError("");
        setAnswer("");

        try {

            const response = await api.post(
                "/matches/demo/ask",
                { question: question.trim() },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    timeout: 30000
                }
            );

            setAnswer(response.data.answer);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "AI Assistant temporarily unavailable"
            );

        } finally {

            setLoading(false);
        }
    };

    if (!user || !token) {

        return (
            <div className="text-center p-10">
                <h2>Please login to use AI Assistant</h2>

                <Link to="/login" className="text-lime-400">
                    Login Now
                </Link>
            </div>
        );
    }

    return (

        <main className="max-w-4xl mx-auto p-6">

            <div className="bg-slate-800 rounded-2xl p-6">

                <h1 className="flex items-center gap-3 text-3xl font-bold text-lime-400">

                    <Sparkles />

                    Ask Cricket AI

                </h1>

                <p className="text-slate-400 mt-3">
                    Ask questions about cricket and the current match.
                </p>

                <form
                    onSubmit={askQuestion}
                    className="mt-6 space-y-4"
                >

                    <textarea
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        placeholder="What is the current match score?"
                        maxLength={300}
                        required
                        className="w-full bg-slate-900 border border-slate-700 p-4 rounded-xl outline-none"
                    />

                    <button
                        disabled={loading}
                        className="bg-lime-400 text-black font-bold px-6 py-3 rounded-xl"
                    >
                        {loading ? "Thinking..." : "Ask AI"}
                    </button>

                </form>

                {error && (
                    <p className="text-red-400 mt-5">
                        {error}
                    </p>
                )}

                {answer && (

                    <div className="mt-6 bg-slate-900 p-5 rounded-xl">

                        <h2 className="text-lime-400 font-bold mb-3">
                            AI Response
                        </h2>

                        <p className="whitespace-pre-wrap leading-relaxed">
                            {answer}
                        </p>

                    </div>

                )}

            </div>

        </main>
    );
}

export default Ask;