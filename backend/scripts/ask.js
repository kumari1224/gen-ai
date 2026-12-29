import { answerQuestion } from "../src/rag.js";

const message = process.argv.slice(2).join(" ").trim();

if (!message) {
    throw new Error('Provide a question, for example: npm run ask -- "How much leave is provided?"');
}

const { answer, sources } = await answerQuestion({ message, history: [] });

console.log(answer);
if (sources.length > 0) {
    console.log("\nSources:");
    for (const source of sources) {
        const page = source.page ? `, page ${source.page}` : "";
        console.log(`- [${source.id}] ${source.file}${page}`);
    }
}
