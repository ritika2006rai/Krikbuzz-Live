import { useEffect, useState } from "react";
import api from "../services/api";

function useLiveMatch(matchId = "demo") {

    const [match, setMatch] = useState(null);
    const [balls, setBalls] = useState([]);
    const [connection, setConnection] = useState("Connecting");
    const [error, setError] = useState("");

    useEffect(() => {

        let socket;
        let reconnectTimer;
        let stopped = false;
        let lastSeq = 0;

        const refreshMatch = async () => {

            try {

                const response = await api.get(
                    `/matches/${matchId}`
                );

                if (stopped) return;

                setMatch(previous => {
                    const latest = response.data.match;

                    if (previous && previous.lastSeq > latest.lastSeq) {
                        return previous;
                    }

                    return latest;
                });

            } catch {
                if (!stopped) {
                    setError("Unable to load match data");
                }
            }
        };

        const connectSocket = () => {

            if (stopped) return;

            setConnection("Connecting");

            socket = new WebSocket(
                `${import.meta.env.VITE_WS_URL}?matchId=${encodeURIComponent(matchId)}&since=${lastSeq}`
            );

            socket.onopen = () => {
                if (stopped) return;

                setConnection("Connected");
                setError("");
            };

            socket.onmessage = (event) => {

                if (stopped) return;

                const data = JSON.parse(event.data);

                if (data.type === "ball") {

                    if (data.seq <= lastSeq) return;

                    lastSeq = data.seq;

                    setBalls(previous =>
                        [data, ...previous].slice(0, 30)
                    );

                    void refreshMatch();
                }

                if (data.type === "commentary") {

                    setBalls(previous =>
                        previous.map(ball =>
                            ball.seq === data.seq
                                ? {
                                    ...ball,
                                    aiCommentary: data.aiCommentary
                                }
                                : ball
                        )
                    );
                }
            };

            socket.onclose = () => {

                if (stopped) return;

                setConnection("Reconnecting");

                reconnectTimer = setTimeout(
                    connectSocket,
                    2000
                );
            };

            socket.onerror = () => {
                if (!stopped) {
                    setConnection("Connection error");
                }
            };
        };

        const initializeMatch = async () => {

            try {

                const response = await api.get(
                    `/matches/${matchId}`
                );

                if (stopped) return;

                setMatch(response.data.match);

                lastSeq = response.data.match.lastSeq;

                connectSocket();

            } catch {

                if (stopped) return;

                setError("Unable to connect to backend");

                setConnection("Disconnected");
            }
        };

        initializeMatch();

        return () => {

            stopped = true;

            clearTimeout(reconnectTimer);

            if (socket) socket.close();
        };

    }, [matchId]);

    return {
        match,
        balls,
        connection,
        error
    };
}

export default useLiveMatch;