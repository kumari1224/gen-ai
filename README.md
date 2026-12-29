# GenAI HR Policy Chat

A full-stack retrieval-augmented generation (RAG) demo. Ask questions about the sample HR policy PDF in a React chat interface. The Node.js API retrieves relevant passages from Pinecone and asks Google Gemini to answer from that context, returning source excerpts with the answer.

## Demo

Ask a question in the chat interface and get an answer grounded in the HR policy, with source excerpts to inspect.

![Policy Chat conversation](assets/screenshots/policy-chat-conversation.png)

![Policy answer with source excerpts](assets/screenshots/policy-chat-answer-sources.png)

## Stack

- React and Vite for the frontend
- Node.js and Express for the backend API
- LangChain for model, PDF, and vector-store integrations
- Google Gemini for answer generation
- Pinecone with `multilingual-e5-large` embeddings for semantic search

## Requirements

- Node.js 20 or newer
- npm
- A Google AI API key
- A Pinecone API key and Pinecone project

## Setup

Install dependencies from the repository root:

```powershell
npm install
```

Create a `.env` file in the repository root:

```env
GOOGLE_API_KEY=your_google_api_key
GOOGLE_MODEL=gemini-4-hydrogen
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_INDEX_NAME=hr-policies
```

`GOOGLE_MODEL` is optional; the default is `gemini-4-hydrogen`. Set it to a model available to your Google AI account. Keep `.env` private; it is excluded from version control. Credentials are read by the backend and are not exposed to the browser.

## Create and populate the vector index

Run these once, from the repository root:

```powershell
npm run index:create
npm run index:ingest
```

The index uses 1024 dimensions, cosine similarity, and the AWS `us-east-1` region. Ingestion reads `rag-data/priyanka-tech-hr-policies.pdf` and stores chunks in the `priyanka-tech-hr-policies` namespace. Create the index before ingesting the PDF.

## Start the app

```powershell
npm run dev
```

This starts both development servers:

- React UI: <http://127.0.0.1:5173>
- Express API: <http://127.0.0.1:3001>

The Vite development server proxies `/api` requests to Express. The chat API accepts a question and recent conversation history, searches Pinecone, and returns an answer with source excerpts.

## Other commands

```powershell
npm run build
npm test
npm run ask -- "How much is the annual learning budget?"
```

`npm start` starts only the backend API. To use the chat UI during development, use `npm run dev`.

## Project layout

```text
backend/
  app.js                 Express API routes
  server.js              API server entry point
  src/                   Gemini, Pinecone, and RAG logic
  scripts/               Index creation, PDF ingestion, CLI question
  test/                  API request validation tests
frontend/
  src/                   React chat interface and styles
  vite.config.js          Dev server and API proxy
rag-data/                 Sample HR policy PDF
```
