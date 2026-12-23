import dotenv from 'dotenv';
import { Pinecone } from '@pinecone-database/pinecone';
import { PineconeEmbeddings, PineconeStore } from '@langchain/pinecone';

dotenv.config();

export const embeddings = new PineconeEmbeddings({
    model: 'multilingual-e5-large',
});

const pc = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY, // reads PINECONE_API_KEY
});

export const pineconeIndex = pc.Index(process.env.PINECONE_INDEX_NAME); // reads PINECONE_INDEX_NAME

export const namespace = 'priyanka-tech-hr-policies'; // specify your namespace here

export const getVectorStore = async () => {
    return PineconeStore.fromExistingIndex(embeddings, {
        pineconeIndex: pineconeIndex,
        namespace: namespace,
    });
};
