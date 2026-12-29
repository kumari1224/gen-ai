import { Pinecone } from "@pinecone-database/pinecone";
import { getRequiredEnv } from "../src/env.js";

const pinecone = new Pinecone({
    apiKey: getRequiredEnv("PINECONE_API_KEY"),
});

await pinecone.createIndex({
    name: getRequiredEnv("PINECONE_INDEX_NAME"),
    dimension: 1024,
    metric: "cosine",
    spec: {
        serverless: {
            cloud: "aws",
            region: "us-east-1",
        },
    },
    waitUntilReady: true,
});

console.log("Pinecone index created successfully.");
