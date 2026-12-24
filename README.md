# GenAI HR Policy RAG Demo

A small command-line demo of retrieval-augmented generation (RAG). It loads the sample HR policy PDF, splits it into chunks, stores embeddings in Pinecone, retrieves relevant passages for a question, and asks Google Gemini to answer using that context.

## Requirements

- Node.js 20 or newer
- npm
- A Google AI API key
- A Pinecone API key and Pinecone project

## Setup

Install the project dependencies from the repository root:

```powershell
npm install
```

Create a `.env` file in the repository root:

```env
GOOGLE_API_KEY=your_google_api_key
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_INDEX_NAME=hr-policies
```

Keep `.env` private; it is excluded from version control.

The Pinecone index created by this project uses 1024 dimensions, cosine similarity, and the AWS `us-east-1` region. The embedding model is `multilingual-e5-large`.

## Run the RAG demo

Run these commands from the repository root, in order:

```powershell
node src/createIndex.js
node src/ingest.js
node src/ask.js
```

Create the index once before ingestion. Ingestion reads `rag-data/priyanka-tech-hr-policies.pdf` and stores its chunks in the configured Pinecone index under the `priyanka-tech-hr-policies` namespace. The question is currently set in `src/ask.js`; edit it to ask something else.

The Gemini model is configured in `src/llm.js`. Change it there if the configured model is unavailable to your Google AI account.

## Other example

`server.js` is currently a standalone example that sends a fixed prompt to Gemini and prints the response; it does not start an HTTP server:

```powershell
node server.js
```
