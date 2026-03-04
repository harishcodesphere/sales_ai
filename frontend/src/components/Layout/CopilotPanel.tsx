/* ═══════════════════════════════════════════════════
   CopilotPanel — right side AI assistant panel
   ═══════════════════════════════════════════════════ */

import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Sparkles } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useAgent } from "../../hooks/useAgent";

interface CopilotPanelProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function CopilotPanel({ isOpen, onClose }: CopilotPanelProps) {
    const { messages, sendMessage, loading } = useAgent();
    const [input, setInput] = useState("");
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || loading) return;
        const msg = input.trim();
        setInput("");
        await sendMessage(msg);
    };

    const suggestions = [
        "How many orders today?",
        "Top 5 customers",
        "Revenue by month",
    ];

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ x: 340, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 340, opacity: 0 }}
                    transition={{ type: "spring", damping: 25, stiffness: 200 }}
                    style={{
                        width: "var(--copilot-width)",
                        height: "100vh",
                        position: "fixed",
                        right: 0,
                        top: 0,
                        background: "rgba(8, 13, 26, 0.95)",
                        borderLeft: "1px solid var(--border-color)",
                        backdropFilter: "blur(20px)",
                        zIndex: 45,
                        display: "flex",
                        flexDirection: "column",
                    }}
                >
                    {/* Header */}
                    <div
                        style={{
                            padding: "18px 20px",
                            borderBottom: "1px solid var(--border-color)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                        }}
                    >
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <Sparkles size={18} style={{ color: "var(--accent-primary)" }} />
                            <span
                                style={{
                                    fontFamily: "var(--font-heading)",
                                    fontWeight: 700,
                                    fontSize: "0.95rem",
                                }}
                            >
                                TAI Copilot
                            </span>
                        </div>
                        <button
                            onClick={onClose}
                            style={{
                                background: "none",
                                border: "none",
                                color: "var(--text-tertiary)",
                                cursor: "pointer",
                                padding: "4px",
                            }}
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {/* Messages */}
                    <div
                        ref={scrollRef}
                        style={{
                            flex: 1,
                            overflowY: "auto",
                            padding: "16px",
                            display: "flex",
                            flexDirection: "column",
                            gap: "12px",
                        }}
                    >
                        {messages.length === 0 && (
                            <div
                                style={{
                                    textAlign: "center",
                                    padding: "40px 20px",
                                    color: "var(--text-tertiary)",
                                    fontSize: "0.85rem",
                                }}
                            >
                                <Sparkles
                                    size={32}
                                    style={{
                                        margin: "0 auto 12px",
                                        color: "var(--accent-primary)",
                                        opacity: 0.5,
                                    }}
                                />
                                <p>Ask TAI anything about your SAP data.</p>
                            </div>
                        )}

                        {messages.map((msg) => (
                            <motion.div
                                key={msg.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                style={{
                                    alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
                                    maxWidth: "90%",
                                }}
                            >
                                <div
                                    style={{
                                        padding: "10px 14px",
                                        borderRadius:
                                            msg.role === "user"
                                                ? "var(--radius-md) var(--radius-md) 4px var(--radius-md)"
                                                : "var(--radius-md) var(--radius-md) var(--radius-md) 4px",
                                        background:
                                            msg.role === "user"
                                                ? "var(--accent-gradient)"
                                                : "var(--bg-card)",
                                        border:
                                            msg.role === "user"
                                                ? "none"
                                                : "1px solid var(--border-color)",
                                        fontSize: "0.84rem",
                                        lineHeight: 1.5,
                                        color: "var(--text-primary)",
                                    }}
                                >
                                    {msg.content}
                                </div>
                            </motion.div>
                        ))}

                        {loading && (
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px",
                                    color: "var(--text-tertiary)",
                                    fontSize: "0.8rem",
                                }}
                            >
                                <div className="spinner" />
                                TAI is thinking…
                            </div>
                        )}
                    </div>

                    {/* Suggestions */}
                    {messages.length === 0 && (
                        <div
                            style={{
                                padding: "0 16px 8px",
                                display: "flex",
                                flexWrap: "wrap",
                                gap: "6px",
                            }}
                        >
                            {suggestions.map((s) => (
                                <button
                                    key={s}
                                    className="chip"
                                    onClick={() => {
                                        setInput(s);
                                    }}
                                    style={{ fontSize: "0.72rem" }}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Input */}
                    <div
                        style={{
                            padding: "12px 16px",
                            borderTop: "1px solid var(--border-color)",
                            display: "flex",
                            gap: "8px",
                        }}
                    >
                        <input
                            className="glass-input"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask TAI…"
                            onKeyDown={(e) => e.key === "Enter" && handleSend()}
                            style={{ fontSize: "0.85rem", padding: "10px 14px", color: "white" }}
                        />
                        <button
                            className="btn-gradient"
                            onClick={handleSend}
                            disabled={loading}
                            style={{ padding: "10px 14px", flexShrink: 0 }}
                        >
                            <Send size={14} />
                        </button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
