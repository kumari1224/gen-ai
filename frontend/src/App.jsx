import { useEffect, useRef, useState } from "react";

const initialMessage = {
    id: "welcome",
    role: "assistant",
    content:
        "Hi! I can help answer questions about the HR policy. Ask me something, and I’ll look for the relevant details in the document.",
    sources: [],
};

const suggestions = [
    "How many days of privilege leave are provided?",
    "How much is the annual learning budget?",
    "What happens to unused leave?",
];

function Message({ message }) {
    const isAssistant = message.role === "assistant";

    return (
        <article className={`message message--${message.role}`}>
            {isAssistant && <div className="avatar avatar--assistant">P</div>}
            <div className="message__body">
                <div className="message__meta">
                    {isAssistant ? "Policy assistant" : "You"}
                </div>
                <div
                    className={`message__bubble${message.error ? " message__bubble--error" : ""}`}
                >
                    {message.content}
                </div>
                {message.sources?.length > 0 && (
                    <div className="sources">
                        <div className="sources__title">Sources</div>
                        {message.sources.map((source) => (
                            <details className="source" key={`${message.id}-${source.id}`}>
                                <summary>
                                    <span className="source__number">[{source.id}]</span>
                                    {source.file}
                                    {source.page ? ` · Page ${source.page}` : ""}
                                </summary>
                                <p>{source.excerpt}</p>
                            </details>
                        ))}
                    </div>
                )}
            </div>
            {!isAssistant && <div className="avatar avatar--user">Y</div>}
        </article>
    );
}

export default function App() {
    const [messages, setMessages] = useState([initialMessage]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const conversationEnd = useRef(null);
    const textarea = useRef(null);

    useEffect(() => {
        conversationEnd.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isLoading]);

    const sendMessage = async (value = input) => {
        const message = value.trim();
        if (!message || isLoading) {
            return;
        }

        const priorHistory = messages
            .filter((item) => item.role === "user" || item.role === "assistant")
            .slice(-8)
            .map(({ role, content }) => ({ role, content }));
        const userMessage = {
            id: crypto.randomUUID(),
            role: "user",
            content: message,
        };

        setMessages((current) => [...current, userMessage]);
        setInput("");
        setIsLoading(true);

        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message, history: priorHistory }),
            });
            const responseText = await response.text();
            let result;

            try {
                result = JSON.parse(responseText);
            } catch {
                if (!responseText.trim()) {
                    throw new Error(
                        "The server closed the connection before responding. Please try again; if it repeats, check the backend logs.",
                    );
                }

                throw new Error(
                    `The server returned an invalid response (HTTP ${response.status}). Check the backend logs.`,
                );
            }

            if (!response.ok) {
                throw new Error(result.error || `Request failed (${response.status}).`);
            }

            setMessages((current) => [
                ...current,
                {
                    id: crypto.randomUUID(),
                    role: "assistant",
                    content: result.answer,
                    sources: result.sources,
                },
            ]);
        } catch (error) {
            setMessages((current) => [
                ...current,
                {
                    id: crypto.randomUUID(),
                    role: "assistant",
                    content:
                        error instanceof TypeError
                            ? "Can't reach the chat API. Make sure both development servers are running, then try again."
                            : error instanceof Error
                              ? error.message
                              : "The request failed. Please try again.",
                    error: true,
                    sources: [],
                },
            ]);
        } finally {
            setIsLoading(false);
            textarea.current?.focus();
        }
    };

    const startNewChat = () => {
        if (!isLoading) {
            setMessages([initialMessage]);
            setInput("");
            textarea.current?.focus();
        }
    };

    const handleKeyDown = (event) => {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            sendMessage();
        }
    };

    const showSuggestions = messages.length === 1;

    return (
        <main className="app-shell">
            <header className="topbar">
                <a className="brand" href="/" aria-label="Policy Chat home">
                    <span className="brand__mark">P</span>
                    <span className="brand__name">Policy<span>Chat</span></span>
                </a>
                <div className="topbar__tag">
                    <span className="status-dot" />
                    DOCUMENT Q&amp;A
                </div>
            </header>

            <section className="chat-card" aria-label="HR policy chatbot">
                <div className="chat-card__header">
                    <div>
                        <div className="eyebrow">GENAI · RAG DEMO</div>
                        <h1>Ask the policy</h1>
                        <p>Answers grounded in the HR policy document.</p>
                    </div>
                    <button
                        className="new-chat-button"
                        type="button"
                        onClick={startNewChat}
                        disabled={isLoading}
                    >
                        <span aria-hidden="true">＋</span>
                        New chat
                    </button>
                </div>

                <div className="conversation" aria-live="polite">
                    {messages.map((message) => (
                        <Message key={message.id} message={message} />
                    ))}
                    {isLoading && (
                        <div className="typing-indicator" role="status">
                            <span className="avatar avatar--assistant">P</span>
                            <span>Searching the policy and drafting an answer</span>
                            <span className="typing-indicator__dots" aria-hidden="true">
                                <i />
                                <i />
                                <i />
                            </span>
                        </div>
                    )}
                    {showSuggestions && (
                        <div className="suggestions" aria-label="Suggested questions">
                            {suggestions.map((suggestion) => (
                                <button
                                    key={suggestion}
                                    type="button"
                                    onClick={() => sendMessage(suggestion)}
                                    disabled={isLoading}
                                >
                                    {suggestion}
                                    <span aria-hidden="true">↗</span>
                                </button>
                            ))}
                        </div>
                    )}
                    <div ref={conversationEnd} />
                </div>

                <form
                    className="composer"
                    onSubmit={(event) => {
                        event.preventDefault();
                        sendMessage();
                    }}
                >
                    <label className="sr-only" htmlFor="question">
                        Ask a question about the HR policy
                    </label>
                    <textarea
                        id="question"
                        ref={textarea}
                        value={input}
                        onChange={(event) => setInput(event.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask a question about the HR policy..."
                        rows={1}
                        maxLength={2000}
                        disabled={isLoading}
                    />
                    <button
                        className="send-button"
                        type="submit"
                        aria-label="Send message"
                        disabled={!input.trim() || isLoading}
                    >
                        <svg viewBox="0 0 20 20" aria-hidden="true">
                            <path d="M3 9.5 17 3l-4.5 14-2.3-5.2L3 9.5Z" />
                            <path d="m10.2 11.8 3.2-3.2" />
                        </svg>
                    </button>
                    <div className="composer__hint">
                        <span>Enter to send</span>
                        <span>·</span>
                        <span>Shift + Enter for a new line</span>
                    </div>
                </form>
            </section>

            <footer className="page-footer">
                AI-generated answers can be inaccurate. Check the cited policy passages.
            </footer>
        </main>
    );
}
