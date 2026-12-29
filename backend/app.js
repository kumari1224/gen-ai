import express from "express";
import { answerQuestion } from "./src/rag.js";

const app = express();
const maxMessageLength = 2000;
const maxHistoryMessages = 12;

app.use(express.json({ limit: "32kb" }));

app.get("/api/health", (_request, response) => {
    response.json({ status: "ok" });
});

app.post("/api/chat", async (request, response) => {
    const { message, history = [] } = request.body ?? {};

    if (typeof message !== "string" || !message.trim()) {
        return response.status(400).json({
            error: "message must be a non-empty string.",
        });
    }

    if (message.length > maxMessageLength) {
        return response.status(400).json({
            error: `message must be ${maxMessageLength} characters or fewer.`,
        });
    }

    if (!Array.isArray(history) || history.length > maxHistoryMessages) {
        return response.status(400).json({
            error: `history must contain no more than ${maxHistoryMessages} messages.`,
        });
    }

    const validHistory = history.every(
        (item) =>
            item &&
            (item.role === "user" || item.role === "assistant") &&
            typeof item.content === "string" &&
            item.content.trim().length > 0 &&
            item.content.length <= maxMessageLength,
    );

    if (!validHistory) {
        return response.status(400).json({
            error: "Each history message must have a valid role and non-empty content.",
        });
    }

    try {
        const result = await answerQuestion({
            message: message.trim(),
            history: history.map(({ role, content }) => ({
                role,
                content: content.trim(),
            })),
        });

        return response.json(result);
    } catch (error) {
        console.error("Chat request failed:", error);
        return response.status(500).json({
            error: "Unable to answer right now. Check the backend logs.",
        });
    }
});

app.use((error, _request, response, _next) => {
    if (error instanceof SyntaxError && "body" in error) {
        return response.status(400).json({ error: "Request body must be valid JSON." });
    }

    if (error?.type === "entity.too.large") {
        return response.status(413).json({ error: "Request body is too large." });
    }

    console.error("Request failed:", error);
    return response.status(500).json({ error: "An unexpected server error occurred." });
});

export default app;
