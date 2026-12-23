import { getAIResponse } from "./src/llm.js";

const userInput = "What is generative AI?";
const aiMsg = await getAIResponse(userInput);
console.log(aiMsg);