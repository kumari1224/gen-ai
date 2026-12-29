import { ChatGoogle } from "@langchain/google";
import { getRequiredEnv } from "./env.js";

const llm = new ChatGoogle(process.env.GOOGLE_MODEL || "gemini-4-hydrogen", {
    apiKey: getRequiredEnv("GOOGLE_API_KEY"),
});

export const getAIResponse = async (userInput) => {
    const response = await llm.invoke(userInput);
    const { content } = response;

    if (typeof content === "string") {
        return content;
    }

    if (Array.isArray(content)) {
        const text = content
            .map((part) => {
                if (typeof part === "string") {
                    return part;
                }

                if (
                    part &&
                    typeof part === "object" &&
                    "text" in part &&
                    typeof part.text === "string"
                ) {
                    return part.text;
                }

                return "";
            })
            .join("");

        if (text.trim()) {
            return text;
        }
    }

    throw new Error("The Google model returned no text content.");
};
