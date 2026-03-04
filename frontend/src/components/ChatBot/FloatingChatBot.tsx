/* ═══════════════════════════════════════════════════
   FloatingChatBot — Nova AI assistant
   Position: fixed bottom-left
   Input at BOTTOM, messages flow UP
   ═══════════════════════════════════════════════════ */

import { useState, useRef, useEffect } from "react";
import { X, Minus, Send, Bot } from "lucide-react";
import { sendChatMessage } from "../../api/client";

interface Message {
    id: string;
    role: "user" | "assistant";
    content: string;
    time: string;
    loading?: boolean;
}

const QUICK_CHIPS = ["Orders", "Revenue", "Stock", "Top Customers", "Open POs"];

const HISTORY_KEY = "tai_chat_history";

function getStoredHistory(): Message[] {
    try {
        const raw = localStorage.getItem(HISTORY_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function fmt(d: Date) {
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function FloatingChatBot() {
    const [open, setOpen] = useState(false);
    const [minimized, setMinimized] = useState(false);
    const [messages, setMessages] = useState<Message[]>(() => {
        const stored = getStoredHistory();
        if (stored.length > 0) return stored;
        return [
            {
                id: "welcome",
                role: "assistant",
                content: "Hi! I'm Nova — your SAP assistant. I can answer any SAP question or help you query your database. Try asking me anything!",
                time: fmt(new Date()),
            },
        ];
    });
    const [input, setInput] = useState("");
    const [convId, setConvId] = useState<string | undefined>();
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Persist history
    useEffect(() => {
        if (messages.length > 1) {
            localStorage.setItem(HISTORY_KEY, JSON.stringify(messages.slice(-50)));
        }
    }, [messages]);

    // Scroll to bottom
    useEffect(() => {
        if (open && !minimized) {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, open, minimized]);

    const sendMessage = async (text: string) => {
        if (!text.trim() || loading) return;
        const userMsg: Message = {
            id: Date.now() + "-u",
            role: "user",
            content: text.trim(),
            time: fmt(new Date()),
        };
        const loadingMsg: Message = {
            id: Date.now() + "-l",
            role: "assistant",
            content: "...",
            time: fmt(new Date()),
            loading: true,
        };
        setMessages(prev => [...prev, userMsg, loadingMsg]);
        setInput("");
        setLoading(true);

        try {
            const res = await sendChatMessage(text.trim(), convId, []);
            setConvId(res.conversation_id);
            const answer =
                res.headline ||
                res.chat_response ||
                res.full_answer ||
                (res.sql_row_count > 0
                    ? `Found ${res.sql_row_count} rows. ${res.full_answer || ""}`
                    : "I processed your query.");

            const assistantMsg: Message = {
                id: Date.now() + "-a",
                role: "assistant",
                content: answer,
                time: fmt(new Date()),
            };
            setMessages(prev => prev.filter(m => !m.loading).concat(assistantMsg));
        } catch {
            const errMsg: Message = {
                id: Date.now() + "-err",
                role: "assistant",
                content: "Sorry, I couldn't process that. Please try again.",
                time: fmt(new Date()),
            };
            setMessages(prev => prev.filter(m => !m.loading).concat(errMsg));
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* Robot button */}
            {!open && (
                <button
                    onClick={() => setOpen(true)}
                    className="chat-pulse"
                    style={{
                        position: "fixed",
                        bottom: 24,
                        right: 8,
                        width: 52,
                        height: 52,
                        borderRadius: "50%",
                        background: "#0083C9",
                        color: "#000",
                        border: "none",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "1.4rem",
                        zIndex: 1000,
                        boxShadow: "0 4px 20px rgba(0, 131, 201, 0.5)",
                        transition: "transform 0.15s ease",
                    }}
                    onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.1)")}
                    onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}
                >
                    <img src="/chatbot.png" alt="ChatBot" style={{ width: 26, height: 26, objectFit: "contain" }} />
                </button>
            )}

            {/* Chat window */}
            {open && (
                <div
                    style={{
                        position: "fixed",
                        bottom: 24,
                        right: 8,
                        width: 380,
                        height: minimized ? 52 : 520,
                        background: "var(--bg-secondary)",
                        border: "1px solid var(--border-active)",
                        borderRadius: "var(--radius-lg)",
                        boxShadow: "var(--shadow-lg)",
                        zIndex: 1000,
                        display: "flex",
                        flexDirection: "column",
                        overflow: "hidden",
                        transition: "height 0.2s ease",
                    }}
                    className="animate-fade-in"
                >
                    {/* Header */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "12px 14px",
                            borderBottom: minimized ? "none" : "1px solid var(--border)",
                            flexShrink: 0,
                            background: "var(--bg-tertiary)",
                        }}
                    >
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <div
                                style={{
                                    width: 28,
                                    height: 28,
                                    borderRadius: "50%",
                                    background: "#0083C9",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    color: "#000",
                                }}
                            >
                                <img src="/chatbot.png" alt="Nova" style={{ width: 15, height: 15, objectFit: "contain" }} />
                            </div>
                            <div>
                                <div style={{ fontWeight: 700, fontSize: "0.85rem", color: "var(--text-primary)" }}>
                                    Nova
                                </div>
                                <div style={{ fontSize: "0.68rem", color: "#0083C9" }}>SAP Assistant</div>
                            </div>
                        </div>
                        <div style={{ display: "flex", gap: 4 }}>
                            <button
                                className="btn-ghost"
                                onClick={() => setMinimized(!minimized)}
                                style={{ padding: "4px 8px" }}
                            >
                                <Minus size={14} />
                            </button>
                            <button
                                className="btn-ghost"
                                onClick={() => setOpen(false)}
                                style={{ padding: "4px 8px" }}
                            >
                                <X size={14} />
                            </button>
                        </div>
                    </div>

                    {!minimized && (
                        <>
                            {/* Messages */}
                            <div
                                style={{
                                    flex: 1,
                                    overflowY: "auto",
                                    padding: "12px",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 8,
                                }}
                            >
                                {messages.map(msg => (
                                    <div
                                        key={msg.id}
                                        style={{
                                            display: "flex",
                                            flexDirection: msg.role === "user" ? "row-reverse" : "row",
                                            gap: 6,
                                            alignItems: "flex-end",
                                        }}
                                    >
                                        {msg.role === "assistant" && (
                                            <div
                                                style={{
                                                    width: 22,
                                                    height: 22,
                                                    borderRadius: "50%",
                                                    background: "#0083C9",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    flexShrink: 0,
                                                    color: "#000",
                                                }}
                                            >
                                                <img src="/chatbot.png" alt="Nova" style={{ width: 12, height: 12, objectFit: "contain" }} />
                                            </div>
                                        )}
                                        <div
                                            style={{
                                                maxWidth: "80%",
                                                padding: "8px 12px",
                                                borderRadius:
                                                    msg.role === "user"
                                                        ? "var(--radius-md) var(--radius-md) 4px var(--radius-md)"
                                                        : "var(--radius-md) var(--radius-md) var(--radius-md) 4px",
                                                background:
                                                    msg.role === "user"
                                                        ? "var(--bg-tertiary)"
                                                        : "var(--bg-primary)",
                                                border: "1px solid var(--border)",
                                                fontSize: "0.82rem",
                                                color: "var(--text-primary)",
                                                lineHeight: 1.5,
                                            }}
                                        >
                                            {msg.loading ? (
                                                <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                                                    <div className="spinner" style={{ width: 12, height: 12, borderWidth: 2 }} />
                                                    <span style={{ color: "var(--text-muted)" }}>Nova is thinking…</span>
                                                </div>
                                            ) : (
                                                msg.content
                                            )}
                                            <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", marginTop: 4, textAlign: msg.role === "user" ? "right" : "left" }}>
                                                {msg.time}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Quick chips */}
                            <div
                                style={{
                                    padding: "6px 12px",
                                    borderTop: "1px solid var(--border)",
                                    display: "flex",
                                    gap: 6,
                                    overflowX: "auto",
                                    flexShrink: 0,
                                }}
                            >
                                {QUICK_CHIPS.map(chip => (
                                    <button
                                        key={chip}
                                        className="chip"
                                        onClick={() => sendMessage(`Show me ${chip.toLowerCase()}`)}
                                        style={{ flexShrink: 0, fontSize: "0.72rem", padding: "4px 10px" }}
                                    >
                                        {chip}
                                    </button>
                                ))}
                            </div>

                            {/* Input */}
                            <div
                                style={{
                                    display: "flex",
                                    gap: 6,
                                    padding: "10px 12px",
                                    borderTop: "1px solid var(--border)",
                                    flexShrink: 0,
                                }}
                            >
                                <input
                                    className="input"
                                    value={input}
                                    onChange={e => setInput(e.target.value)}
                                    onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendMessage(input)}
                                    placeholder="Type a question…"
                                    style={{ fontSize: "0.83rem", padding: "8px 12px" }}
                                    disabled={loading}
                                />
                                <button
                                    className="btn-primary"
                                    onClick={() => sendMessage(input)}
                                    disabled={!input.trim() || loading}
                                    style={{ padding: "8px 12px", flexShrink: 0 }}
                                >
                                    <Send size={14} />
                                </button>
                            </div>
                        </>
                    )}
                </div>
            )}
        </>
    );
}
