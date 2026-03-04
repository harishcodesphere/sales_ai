/* ═══════════════════════════════════════════════════
   ChatHistoryPage — full conversation view
   ═══════════════════════════════════════════════════ */

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Send, Trash2, Copy, Sparkles, Check } from "lucide-react";
import { useAgent } from "../../hooks/useAgent";
import DynamicChart from "../Charts/DynamicChart";

export default function ChatHistoryPage() {
    const { messages, sendMessage, clearHistory, loading } = useAgent();
    const [input, setInput] = useState("");
    const [copiedId, setCopiedId] = useState<string | null>(null);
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

    const copyContent = (id: string, text: string) => {
        navigator.clipboard.writeText(text);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                height: "calc(100vh - var(--topbar-height) - 48px)",
            }}
        >
            {/* Header */}
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: "16px",
                }}
            >
                <div>
                    <h2 className="section-heading">Conversation</h2>
                    <p className="section-subheading" style={{ marginBottom: 0 }}>
                        {messages.length} messages
                    </p>
                </div>
                <button className="btn-ghost" onClick={clearHistory}>
                    <Trash2 size={12} /> Clear
                </button>
            </div>

            {/* Messages */}
            <div
                ref={scrollRef}
                className="glass-card-static"
                style={{
                    flex: 1,
                    overflowY: "auto",
                    padding: "20px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "16px",
                    marginBottom: "16px",
                }}
            >
                {messages.length === 0 && (
                    <div
                        style={{
                            flex: 1,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexDirection: "column",
                            color: "var(--text-tertiary)",
                            gap: "12px",
                        }}
                    >
                        <Sparkles size={40} style={{ opacity: 0.3 }} />
                        <span style={{ fontSize: "0.9rem" }}>
                            Start a conversation with TAI
                        </span>
                    </div>
                )}

                {messages.map((msg) => (
                    <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        style={{
                            alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
                            maxWidth: "75%",
                            position: "relative",
                        }}
                    >
                        {/* Copy button on hover */}
                        <button
                            onClick={() => copyContent(msg.id, msg.content)}
                            style={{
                                position: "absolute",
                                top: "6px",
                                right: msg.role === "user" ? undefined : "6px",
                                left: msg.role === "user" ? "6px" : undefined,
                                background: "var(--bg-secondary)",
                                border: "1px solid var(--border-color)",
                                borderRadius: "4px",
                                padding: "2px 6px",
                                cursor: "pointer",
                                color: "var(--text-tertiary)",
                                fontSize: "0.65rem",
                                opacity: 0.6,
                                transition: "opacity 0.2s",
                                zIndex: 1,
                            }}
                        >
                            {copiedId === msg.id ? <Check size={10} /> : <Copy size={10} />}
                        </button>

                        {/* Bubble */}
                        <div
                            style={{
                                padding: "14px 18px",
                                borderRadius:
                                    msg.role === "user"
                                        ? "var(--radius-lg) var(--radius-lg) 4px var(--radius-lg)"
                                        : "var(--radius-lg) var(--radius-lg) var(--radius-lg) 4px",
                                background:
                                    msg.role === "user"
                                        ? "var(--accent-gradient)"
                                        : "var(--bg-card)",
                                border:
                                    msg.role === "user"
                                        ? "none"
                                        : "1px solid var(--border-color)",
                                fontSize: "0.88rem",
                                lineHeight: 1.6,
                                color: "var(--text-primary)",
                            }}
                        >
                            {msg.content}

                            {/* Inline chart if AI response has data */}
                            {msg.response?.sql_rows &&
                                msg.response.sql_rows.length > 0 &&
                                msg.response.sql_columns && (
                                    <div style={{ marginTop: "16px" }}>
                                        <DynamicChart
                                            type={msg.response.suggested_viz || "bar"}
                                            data={msg.response.sql_rows}
                                            columns={msg.response.sql_columns}
                                            xAxis={msg.response.viz_x_axis || undefined}
                                            yAxis={msg.response.viz_y_axis || undefined}
                                        />
                                    </div>
                                )}

                            {/* Inline SQL */}
                            {msg.response?.sql_query && (
                                <pre
                                    className="sql-editor"
                                    style={{
                                        marginTop: "12px",
                                        fontSize: "0.78rem",
                                        maxHeight: "120px",
                                        overflow: "auto",
                                    }}
                                >
                                    {msg.response.sql_query}
                                </pre>
                            )}
                        </div>

                        {/* Timestamp */}
                        <div
                            style={{
                                fontSize: "0.68rem",
                                color: "var(--text-tertiary)",
                                marginTop: "4px",
                                textAlign: msg.role === "user" ? "right" : "left",
                                padding: "0 4px",
                            }}
                        >
                            {new Date(msg.timestamp).toLocaleTimeString()}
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
                            fontSize: "0.82rem",
                        }}
                    >
                        <div className="spinner" />
                        TAI is thinking…
                    </div>
                )}
            </div>

            {/* Input */}
            <div style={{ display: "flex", gap: "10px" }}>
                <input
                    className="glass-input"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask TAI about your SAP data…"
                    onKeyDown={(e) => e.key === "Enter" && handleSend()}
                    style={{ flex: 1, fontSize: "0.95rem" }}
                />
                <button
                    className="btn-gradient"
                    onClick={handleSend}
                    disabled={loading}
                    style={{ padding: "12px 24px" }}
                >
                    {loading ? (
                        <div className="spinner" style={{ borderTopColor: "white" }} />
                    ) : (
                        <Send size={16} />
                    )}
                </button>
            </div>
        </div>
    );
}
