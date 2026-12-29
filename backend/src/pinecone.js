import { Pinecone } from "@pinecone-database/pinecone";
import { PineconeEmbeddings, PineconeStore } from "@langchain/pinecone";
import { getRequiredEnv } from "./env.js";

export const embeddings = new PineconeEmbeddings({
    model: "multilingual-e5-large",
});

const pinecone = new Pinecone({
    apiKey: getRequiredEnv("PINECONE_API_KEY"),
});

export const pineconeIndex = pinecone.Index(
    getRequiredEnv("PINECONE_INDEX_NAME"),
);

export const namespace = "priyanka-tech-hr-policies";

export const getVectorStore = async () =>
    PineconeStore.fromExistingIndex(embeddings, {
        pineconeIndex,
        namespace,
    });
