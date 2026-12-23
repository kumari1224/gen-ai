import { getAIResponse } from './llm.js';
import { getVectorStore } from './pinecone.js';

let question = "How many days of Privilege Leave do employees get per year, and how many can be carried forward?";

// Expected Answer: 18 days per year (accrued at 1.5 days/month), with up to 10 unused days carried forward.

let question2 = "How much is the annual Learning & Development budget?";

// Expected Answer: Up to ₹40,000 (or $500 USD equivalent) per year for job-relevant certifications, books, and conferences.

// LLM response without the company policy context

// const aiMsg = await getAIResponse(question);

// console.log(aiMsg); // You won't be able to get this response until you have created the index and ingested the data into Pinecone.

// LLM response with the company policy context
let vectorStore = await getVectorStore();

const results = await vectorStore.similaritySearch(question2, 3);

// console.log("Results from Pinecone vector database : ", results);

const context = results.map((result) => result.pageContent).join("\n");

const prompt = `You are a helpful AI assistant. 
Use the following context to answer the question.
If you don't know the answer, say "I don't know".

Context:\n${context}

Question: ${question2}
`;

const aiMsg = await getAIResponse(prompt); 

console.log("AI Response : ", aiMsg); // Answers properly with the context from the company policy document.
