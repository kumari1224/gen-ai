/**
 * Load PDF
 * Chunk them
 * Embeddings
 * Store in vector database
 */
import { PDFLoader } from '@langchain/community/document_loaders/fs/pdf';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { PineconeStore } from '@langchain/pinecone';
import { embeddings, pineconeIndex, namespace } from './pinecone.js';

// 1. Load PDF
const loader = new PDFLoader('./rag-data/priyanka-tech-hr-policies.pdf');
const docs = await loader.load();

// 2. Chunk them
const textSplitter = new RecursiveCharacterTextSplitter({
    chunkSize: 500,
    chunkOverlap: 100,
});
const chunks = await textSplitter.splitDocuments(docs);
// console.log("CHUNKS CREATED :",chunks);


console.log("Reach here :")
// 3+4. Embeddings and Store in vector database
const vectorStore = await PineconeStore.fromDocuments(chunks, embeddings, {
    pineconeIndex: pineconeIndex,
    namespace: namespace,
});

console.log("All data stored in Pinecone vector database successfully!");