import WebSocket from "ws";

const CLIENT_COUNT = 50;

const response = await fetch(
    "http://localhost:3000/api/matches/demo"
);

const { match } = await response.json();

const since = match.lastSeq;

const sockets = [];
const arrivals = new Map();

let connected = 0;
let peakConnected = 0;

const createClient = (id) => {

    return new Promise((resolve, reject) => {

        const socket = new WebSocket(
            `ws://localhost:3000/ws?matchId=demo&since=${since}`
        );

        sockets.push(socket);

        let received = 0;
        let lastSeq = since;

        const timeout = setTimeout(() => {
            reject(new Error(`Client ${id} timed out`));
        }, 20000);

        socket.on("open", () => {

            connected++;

            peakConnected = Math.max(
                peakConnected,
                connected
            );

            console.log(`Client ${id} connected`);
        });

        socket.on("message", (raw) => {

            const data = JSON.parse(raw.toString());

            if (data.type !== "ball" || received >= 3) {
                return;
            }

            if (data.seq !== lastSeq + 1) {

                clearTimeout(timeout);

                reject(new Error(
                    `Client ${id}: sequence mismatch`
                ));

                return;
            }

            lastSeq = data.seq;
            received++;

            if (!arrivals.has(data.seq)) {
                arrivals.set(data.seq, []);
            }

            arrivals.get(data.seq).push(Date.now());

            if (received === 3) {

                clearTimeout(timeout);

                resolve(id);
            }
        });

        socket.on("error", (error) => {

            clearTimeout(timeout);

            reject(error);
        });

        socket.on("close", () => {

            connected--;

            if (received < 3) {
                clearTimeout(timeout);
                reject(new Error(`Client ${id} disconnected`));
            }
        });
    });
};

const results = await Promise.allSettled(
    Array.from(
        { length: CLIENT_COUNT },
        (_, index) => createClient(index + 1)
    )
);

const passed = results.filter(
    result => result.status === "fulfilled"
).length;

const spreads = [...arrivals.values()]
    .filter(times => times.length === CLIENT_COUNT)
    .map(times => Math.max(...times) - Math.min(...times));

console.log("\n--- LOAD TEST RESULT ---");
console.log("Total clients:", CLIENT_COUNT);
console.log("Peak connected:", peakConnected);
console.log("Passed:", passed);
console.log("Failed:", CLIENT_COUNT - passed);
console.log(
    "Maximum delivery spread (ms):",
    spreads.length ? Math.max(...spreads) : "Unavailable"
);

sockets.forEach(socket => socket.terminate());

process.exitCode =
    passed === CLIENT_COUNT &&
    peakConnected === CLIENT_COUNT ? 0 : 1;