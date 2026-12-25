import Chat from "../models/chat.model.js";
import Match from "../models/match.model.js";
import eventBus from "../services/eventBus.js";

// Server-approved cricket reactions
const ALLOWED_REACTIONS = [
    "Great shot!",
    "Brilliant six!",
    "Excellent bowling!",
    "Amazing catch!",
    "What a match!",
    "Well played!",
    "Come on team!"
];

// Send cricket reaction
export const sendMessage = async (req, res) => {

    try {

        const matchId = req.params.id;
        const { text } = req.body;

        if (!["fan", "admin"].includes(req.user.role)) {

            return res.status(403).json({
                message: "Only fans can send reactions"
            });
        }

        // Only approved reactions are accepted
        if (!ALLOWED_REACTIONS.includes(text)) {

            return res.status(422).json({
                message: "Please select an approved cricket reaction"
            });
        }

        const match = await Match.exists({
            matchId
        });

        if (!match) {

            return res.status(404).json({
                message: "Match not found"
            });
        }

        // Save predefined reaction
        const chat = await Chat.create({

            matchId,

            userId: req.user._id,

            userName: "Cricket Fan",

            text,

            moderationStatus: "approved"
        });

        // Broadcast reaction
        eventBus.emit("chat", {

            type: "chat",

            id: chat._id,

            matchId: chat.matchId,

            userName: chat.userName,

            text: chat.text,

            createdAt: chat.createdAt
        });

        res.status(201).json({

            message: "Reaction sent successfully",

            chat
        });

    } catch (error) {

        console.error(
            "Chat error:",
            error.message
        );

        res.status(500).json({
            message: "Unable to send reaction"
        });
    }
};

// Get previous messages
export const getChatHistory = async (req, res) => {

    try {

        const matchId = req.params.id;

        const match = await Match.exists({
            matchId
        });

        if (!match) {

            return res.status(404).json({
                message: "Match not found"
            });
        }

        const messages = await Chat.find({

            matchId,

            moderationStatus: "approved"

        })

        .select("matchId userName text createdAt")

        .sort({
            createdAt: -1,
            _id: -1
        })

        .limit(50)

        .lean();

        res.status(200).json({

            messages: messages.reverse()

        });

    } catch (error) {

        console.error(
            "Chat history error:",
            error.message
        );

        res.status(500).json({
            message: "Unable to fetch chat history"
        });
    }
};