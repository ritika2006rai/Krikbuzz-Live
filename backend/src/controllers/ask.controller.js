import { askMatch } from "../services/ask.service.js";

export const askQuestion = async (req, res) => {

    try {

        const matchId = req.params.id;

        const { question } = req.body;

        // Validate question
        if (
            typeof question !== "string" ||
            !question.trim() ||
            question.trim().length > 300
        ) {

            return res.status(400).json({

                message: "Question must contain 1 to 300 characters"

            });
        }

        // Generate answer using AI
        const answer = await askMatch(
            matchId,
            question.trim()
        );

        // Check match availability
        if (answer === null) {

            return res.status(404).json({

                message: "Match not found"

            });
        }

        return res.status(200).json({

            answer

        });

    } catch (error) {

        console.error(
            "Ask Match error:",
            error.message
        );

        return res.status(503).json({

            message: "AI assistant temporarily unavailable"

        });
    }
};