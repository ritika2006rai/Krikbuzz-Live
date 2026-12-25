import { GoogleGenAI } from "@google/genai";
import Ball from "../models/ball.model.js";
import eventBus from "./eventBus.js";

let isProcessing = false;
let nextRequestAt = 0;

// Generate commentary using Gemini
const requestCommentary = async (ball) => {

    try {

        const ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        });

        const response = await ai.models.generateContent({

            model: process.env.GEMINI_MODEL ||
                "gemini-2.5-flash",

            contents: JSON.stringify({
                battingTeam: ball.battingTeam,
                batter: ball.batter,
                bowler: ball.bowler,
                runs: ball.runs,
                extras: ball.extras,
                extraType: ball.extraType,
                isWicket: ball.isWicket,
                totalRuns: ball.totalRuns,
                totalWickets: ball.totalWickets
            }),

            config: {

                systemInstruction: `
                    Generate one short cricket commentary
                    sentence using only the supplied data.

                    Do not invent facts or player names.

                    Maximum 25 words.
                `,

                temperature: 0.3,

                maxOutputTokens: 150,

                httpOptions: {
                    timeout: 20000
                }
            }
        });

        const commentary = response.text?.trim();

        if (!commentary) return;

        const result = await Ball.updateOne(
            {
                matchId: ball.matchId,
                seq: ball.seq
            },
            {
                $set: {
                    aiCommentary: commentary
                }
            }
        );

        if (result.matchedCount > 0) {

            eventBus.emit("commentary", {
                type: "commentary",
                matchId: ball.matchId,
                seq: ball.seq,
                aiCommentary: commentary
            });

            console.log("AI Commentary:", commentary);
        }

    } catch (error) {

        const message = error.message || String(error);

        const quotaExceeded =
            /429|RESOURCE_EXHAUSTED/.test(message);

        if (quotaExceeded) {

            const retryMatch = message.match(
                /"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/
            );

            const retryMs = retryMatch
                ? Math.ceil(Number(retryMatch[1]) * 1000) + 1000
                : 3600000;

            nextRequestAt = Math.max(
                nextRequestAt,
                Date.now() + retryMs
            );

            console.log(
                "Gemini quota exceeded. Next commentary retry:",
                new Date(nextRequestAt).toLocaleString()
            );

        } else {

            console.error(
                "AI commentary error:",
                message
            );
        }

    } finally {

        isProcessing = false;
    }
};

// Called when a new delivery is generated
export const generateAICommentary = (ball) => {

    if (process.env.AI_COMMENTARY_ENABLED !== "true") {
        return;
    }

    if (!process.env.GEMINI_API_KEY) {
        return;
    }

    if (isProcessing || Date.now() < nextRequestAt) {
        return;
    }

    const configuredInterval = Number(
        process.env.AI_COMMENTARY_INTERVAL_MS
    );

    const interval =
        Number.isFinite(configuredInterval) &&
        configuredInterval >= 600000
            ? configuredInterval
            : 600000;

    isProcessing = true;

    nextRequestAt = Date.now() + interval;

    void requestCommentary(ball);
};