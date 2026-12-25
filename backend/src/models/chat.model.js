import mongoose from "mongoose";

const chatSchema = new mongoose.Schema({

    matchId: {
        type: String,
        required: true,
        trim: true
    },

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    userName: {
        type: String,
        required: true,
        trim: true
    },

    text: {
        type: String,
        required: true,
        trim: true,
        minlength: 1,
        maxlength: 300
    },

    moderationStatus: {
        type: String,
        enum: ["approved", "rejected", "pending"],
        default: "pending"
    }

}, {
    timestamps: true
});

// Index for retrieving chat history
chatSchema.index({
    matchId: 1,
    createdAt: -1
});

// Index for rate limiting
chatSchema.index({
    userId: 1,
    createdAt: -1
});

const Chat = mongoose.model("Chat", chatSchema);

export default Chat;