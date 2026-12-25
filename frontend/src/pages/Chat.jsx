import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, Send, Radio } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const reactions = [
    "Great shot!",
    "Brilliant six!",
    "Excellent bowling!",
    "Amazing catch!",
    "What a match!",
    "Well played!",
    "Come on team!"
];

// Prevent duplicate messages
function mergeMessages(oldMessages, newMessages) {

    const unique = new Map();

    [...oldMessages, ...newMessages].forEach((message) => {

        const id = message._id || message.id;

        if (id) {
            unique.set(id, message);
        }
    });

    return Array.from(unique.values())
        .sort(
            (a, b) =>
                new Date(a.createdAt) - new Date(b.createdAt)
        )
        .slice(-50);
}

function Chat() {

    const { user, token } = useAuth();

    const [messages, setMessages] = useState([]);
    const [text, setText] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [connection, setConnection] = useState("Connecting");

    // WebSocket connection
    useEffect(() => {

        if (!token) return;

        let active = true;
        let socket;
        let retryTimer;

        const fetchMessages = async () => {

            try {

                const response = await api.get(
                    "/matches/demo/chat",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (active) {

                    setMessages(previous =>
                        mergeMessages(
                            previous,
                            response.data.messages
                        )
                    );
                }

            } catch (err) {

                if (active) {

                    setError(
                        err.response?.data?.message ||
                        "Unable to load chat history"
                    );
                }
            }
        };

        const connect = async () => {

            if (!active) return;

            try {

                const response = await api.get("/matches/demo");

                if (!active) return;

                const lastSeq = response.data.match.lastSeq;

                const url =
                    `${import.meta.env.VITE_WS_URL}?matchId=demo&since=${lastSeq}`;

                socket = new WebSocket(url);

                socket.onopen = () => {

                    socket.send(JSON.stringify({
                        type: "auth",
                        token
                    }));
                };

                socket.onmessage = (event) => {

                    if (!active) return;

                    let data;

                    try {
                        data = JSON.parse(event.data);
                    } catch {
                        return;
                    }

                    if (data.type === "auth") {

                        if (data.success) {

                            setConnection("Connected");

                            fetchMessages();

                        } else {

                            setConnection("Authentication failed");
                        }
                    }

                    if (data.type === "chat") {

                        setMessages(previous =>
                            mergeMessages(previous, [data])
                        );
                    }
                };

                socket.onclose = () => {

                    if (!active) return;

                    setConnection("Reconnecting");

                    retryTimer = setTimeout(connect, 3000);
                };

            } catch {

                if (!active) return;

                setConnection("Reconnecting");

                retryTimer = setTimeout(connect, 3000);
            }
        };

        fetchMessages();
        connect();

        return () => {

            active = false;

            clearTimeout(retryTimer);

            if (socket) {
                socket.close();
            }
        };

    }, [token]);

    // Send selected reaction
    const sendMessage = async (e) => {

        e.preventDefault();

        if (!reactions.includes(text) || loading) return;

        setLoading(true);
        setError("");

        try {

            const response = await api.post(

                "/matches/demo/chat",

                { text },

                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    timeout: 30000
                }
            );

            if (response.data.chat) {

                setMessages(previous =>
                    mergeMessages(
                        previous,
                        [response.data.chat]
                    )
                );
            }

            setText("");

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to send reaction"
            );

        } finally {

            setLoading(false);
        }
    };

    // Login required
    if (!user || !token) {

        return (

            <div className="text-center p-10">

                <h2>Please login to access Fan Chat</h2>

                <Link
                    to="/login"
                    className="text-lime-400"
                >
                    Login Now
                </Link>

            </div>
        );
    }

    return (

        <main className="max-w-4xl mx-auto p-6">

            <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">

                {/* Chat Header */}

                <div className="flex flex-wrap justify-between items-center gap-4 mb-6">

                    <h1 className="text-3xl font-bold flex items-center gap-3">

                        <MessageCircle className="text-lime-400" />

                        Fan Chat

                    </h1>

                    <span className="flex items-center gap-2 text-lime-400">

                        <Radio size={16} />

                        {connection}

                    </span>

                </div>

                {/* Chat Messages */}

                <div className="h-96 overflow-y-auto space-y-3">

                    {messages.length === 0 && (

                        <p className="text-center text-slate-400">
                            No reactions yet.
                        </p>

                    )}

                    {messages.map(message => (

                        <div
                            key={message._id || message.id}
                            className="bg-slate-900 p-4 rounded-xl"
                        >

                            <p className="font-bold text-lime-400">
                                {message.userName}
                            </p>

                            <p className="mt-1 break-words">
                                {message.text}
                            </p>

                            <p className="text-xs text-slate-500 mt-2">

                                {new Date(
                                    message.createdAt
                                ).toLocaleTimeString()}

                            </p>

                        </div>

                    ))}

                </div>

                {/* Error Message */}

                {error && (

                    <p className="text-red-400 mt-4">
                        {error}
                    </p>

                )}

                {/* Reaction Form */}

                {["fan", "admin"].includes(user.role) && (

                    <form
                        onSubmit={sendMessage}
                        className="flex gap-3 mt-5"
                    >

                        <select
                            value={text}
                            onChange={e => setText(e.target.value)}
                            className="flex-1 min-w-0 bg-slate-950 border border-slate-700 p-3 rounded-xl"
                        >

                            <option value="">
                                Select reaction
                            </option>

                            {reactions.map(reaction => (

                                <option
                                    key={reaction}
                                    value={reaction}
                                >
                                    {reaction}
                                </option>

                            ))}

                        </select>

                        <button
                            type="submit"
                            disabled={loading || !text}
                            aria-label="Send reaction"
                            className="bg-lime-400 text-black px-5 rounded-xl font-bold disabled:opacity-50"
                        >

                            <Send size={20} />

                        </button>

                    </form>

                )}

                <p className="text-xs text-slate-400 mt-3">
                    Select an approved cricket reaction.
                </p>

            </div>

        </main>
    );
}

export default Chat;