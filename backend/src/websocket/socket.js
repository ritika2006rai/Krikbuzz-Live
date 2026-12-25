import { WebSocketServer, WebSocket } from "ws";

import Match from "../models/match.model.js";
import Ball from "../models/ball.model.js";
import eventBus from "../services/eventBus.js";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export const initializeWebSocket = (server) => {

    const wss = new WebSocketServer({
        server,
        path: "/ws",
        maxPayload: 4096
    });

    // Send a ball without duplicates
    const sendBall = (socket, ball) => {

        if (socket.readyState !== WebSocket.OPEN) {
            return;
        }

        if (ball.seq <= socket.lastSeq) {
            return;
        }

        socket.send(JSON.stringify({
            ...ball,
            type: "ball"
        }));

        socket.lastSeq = ball.seq;
    };

    // Handle new client connections
    wss.on("connection", async (socket, req) => {

        try {

            const url = new URL(
                req.url,
                "http://localhost"
            );

            const matchId =
                url.searchParams.get("matchId");

            const since = Number(
                url.searchParams.get("since") ?? 0
            );

            if (
                !matchId ||
                !Number.isSafeInteger(since) ||
                since < 0
            ) {
                socket.close(1008, "Invalid parameters");
                return;
            }

            socket.matchId = matchId;
            socket.lastSeq = since;
            socket.replaying = true;
            socket.pendingBalls = [];
            socket.isAlive = true;
            socket.chatAuthUntil = 0;

            socket.on("message", async (raw) => {

                try {

                    const data = JSON.parse(raw.toString());

                    if (data.type !== "auth") return;

                    socket.chatAuthUntil = 0;

                    const decoded = jwt.verify(
                        data.token,
                        process.env.JWT_SECRET,
                        { algorithms: ["HS256"] }
                    );

                    const user = await User.findById(decoded.id);

                    if (
                        !user ||
                        !decoded.exp ||
                        decoded.exp * 1000 <= Date.now() ||
                        socket.readyState !== WebSocket.OPEN
                    ) {
                        throw new Error("Invalid user or connection");
                    }

                    socket.chatAuthUntil = decoded.exp * 1000;

                    socket.send(JSON.stringify({
                        type: "auth",
                        success: true
                    }));

                } catch (error) {

                    socket.chatAuthUntil = 0;

                    if (socket.readyState === WebSocket.OPEN) {
                        socket.send(JSON.stringify({
                            type: "auth",
                            success: false,
                            message: "Authentication failed"
                        }));
                    }
                }
            });

            socket.on("pong", () => {
                socket.isAlive = true;
            });

            socket.on("error", (error) => {
                console.error(
                    "Socket error:",
                    error.message
                );
            });

            const match = await Match.findOne({
                matchId
            }).lean();

            if (!match) {
                socket.close(1008, "Match not found");
                return;
            }

            if (since > match.lastSeq) {
                socket.close(1008, "Invalid sequence");
                return;
            }

            // Fetch missed deliveries
            const missedBalls = await Ball.find({

                matchId,

                seq: { $gt: since }

            })
                .sort({ seq: 1 })
                .lean();

            // Send missed deliveries first
            for (const ball of missedBalls) {
                sendBall(socket, ball);
            }

            // Send live deliveries received during replay
            socket.pendingBalls.sort(
                (a, b) => a.seq - b.seq
            );

            for (const ball of socket.pendingBalls) {
                sendBall(socket, ball);
            }

            socket.pendingBalls = [];
            socket.replaying = false;

            console.log(
                "WebSocket connected:",
                matchId,
                "since:",
                since
            );

        } catch (error) {

            console.error(
                "WebSocket connection error:",
                error.message
            );

            socket.close(1011, "Server error");
        }
    });

    // Broadcast new deliveries
    const broadcastBall = (ball) => {

        for (const socket of wss.clients) {

            if (
                socket.readyState !== WebSocket.OPEN ||
                socket.matchId !== ball.matchId
            ) {
                continue;
            }

            if (socket.replaying) {

                socket.pendingBalls.push(ball);

            } else {

                sendBall(socket, ball);
            }
        }
    };

    eventBus.on("ball", broadcastBall);
    // Broadcast chat messages to connected clients
    const broadcastChat = (message) => {

        for (const socket of wss.clients) {

            if (
                socket.readyState !== WebSocket.OPEN ||
                socket.matchId !== message.matchId ||
                !(socket.chatAuthUntil > Date.now())
            ) {
                continue;
            }

            socket.send(JSON.stringify({
                type: "chat",
                id: message.id,
                matchId: message.matchId,
                userName: message.userName,
                text: message.text,
                createdAt: message.createdAt
            }));
        }
    };

    // Listen for chat events
    eventBus.on("chat", broadcastChat);
    // Broadcast AI-generated commentary
    const broadcastCommentary = (commentary) => {

        for (const socket of wss.clients) {

            if (
                socket.readyState !== WebSocket.OPEN ||
                socket.matchId !== commentary.matchId
            ) {
                continue;
            }

            socket.send(JSON.stringify({

                ...commentary,

                type: "commentary"

            }));
        }
    };

    // Listen for AI commentary events
    eventBus.on("commentary", broadcastCommentary);
    // Detect disconnected clients
    const heartbeat = setInterval(() => {

        for (const socket of wss.clients) {

            if (socket.isAlive === false) {
                socket.terminate();
                continue;
            }

            socket.isAlive = false;
            socket.ping();
        }

    }, 30000);

    wss.on("close", () => {

        clearInterval(heartbeat);

        eventBus.off("ball", broadcastBall);

        eventBus.off("chat", broadcastChat);

        eventBus.off("commentary", broadcastCommentary);
    });
    console.log("WebSocket Server Ready");

    return wss;
};