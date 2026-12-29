import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { PineconeStore } from "@langchain/pinecone";
import { fileURLToPath } from "node:url";
import { embeddings, namespace, pineconeIndex } from "../src/pinecone.js";

const pdfPath = fileURLToPath(
    new URL("../../rag-data/priyanka-tech-hr-policies.pdf", import.meta.url),
);
const loader = new PDFLoader(pdfPath);
const documents = await loader.load();
const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 500,
    chunkOverlap: 100,
});
const chunks = await splitter.splitDocuments(documents);

await PineconeStore.fromDocuments(chunks, embeddings, {
    pineconeIndex,
    namespace,
});

console.log(`Ingested ${chunks.length} document chunks into Pinecone.`);
