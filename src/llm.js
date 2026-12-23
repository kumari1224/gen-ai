import dotenv from "dotenv";
import { ChatGoogle  } from "@langchain/google";

dotenv.config();

const llm = new ChatGoogle("gemini-4-hydrogen");

const getAIResponse = async (userInput) => {
    const aiMsg = await llm.invoke(userInput);
    return aiMsg?.content;
}

export { getAIResponse };