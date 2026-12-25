import "dotenv/config";
import http from "http";

import app from "./src/app.js";
import connectDB from "./src/config/db.js";

import {
    initializeDemoMatch
} from "./src/simulator/demoMatch.js";

import {
    startSimulator
} from "./src/simulator/cricketSimulator.js";

import {
    initializeWebSocket
} from "./src/websocket/socket.js";

const PORT = process.env.PORT || 3000;

const server = http.createServer(app);

const startServer = async () => {

    try {

        await connectDB();

        await initializeDemoMatch();

        initializeWebSocket(server);

        server.listen(PORT, () => {

            console.log(
                `Server running on port ${PORT}`
            );

            startSimulator();
        });

    } catch (error) {

        console.error(
            "Server startup failed:",
            error.message
        );

        process.exit(1);
    }
};

startServer();