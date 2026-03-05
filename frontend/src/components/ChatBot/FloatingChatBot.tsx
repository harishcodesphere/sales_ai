/* ═══════════════════════════════════════════════════
   FloatingChat — Nova AI assistant with smart navigation
   Inspired by Claude: chat-first, navigation-aware
   ═══════════════════════════════════════════════════ */

import { useState, useRef, useEffect } from "react";
import { X, Minus, Send, Sparkles, NavigationIcon } from "lucide-react";
import { sendChatMessage } from "../../api/client";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

interface Message {
    id: string;
    role: "user" | "assistant";
    content: string;
    time: string;
    loading?: boolean;
    navAction?: { label: string; path: string };
}

const QUICK_CHIPS = ["Dashboard", "Query Studio", "Sales Orders", "Revenue", "Top Customers"];

const HISTORY_KEY = "tai_chat_history";

// Smart navigation intent matcher
const NAV_INTENTS: { patterns: RegExp[]; path: (role: string) => string; label: string }[] = [
    {
        patterns: [/dashboard/i, /overview/i, /home/i, /go home/i],
        path: (r) => `/${r === "Admin" ? "admin" : r === "Dev" ? "dev" : "user"}/overview`,
        label: "Dashboard",
    },
    {
        patterns: [/query studio/i, /query/i, /ask sap/i, /neural query/i, /chat.*sap/i, /talk.*sap/i],
        path: (r) => `/${r === "Admin" ? "admin" : r === "Dev" ? "dev" : "user"}/query`,
        label: "Query Studio",
    },
    {
        patterns: [/reports?/i, /my reports/i],
        path: (r) => `/${r === "Admin" ? "admin" : r === "Dev" ? "dev" : "user"}/reports`,
        label: "My Reports",
    },
    {
        patterns: [/settings?/i, /profile/i, /preferences/i],
        path: () => "/settings",
        label: "Settings",
    },
    {
        patterns: [/users?/i, /user management/i, /manage users/i],
        path: () => "/admin/users",
        label: "User Management",
    },
    {
        patterns: [/audit/i, /audit log/i],
        path: () => "/admin/audit-logs",
        label: "Audit Logs",
    },
    {
        patterns: [/sql editor/i, /sql/i, /editor/i],
        path: (r) => `/${r === "Admin" ? "admin" : r === "Dev" ? "dev" : "user"}/explorer`,
        label: "SQL Editor",
    },
    {
        patterns: [/saved queries/i, /saved/i, /bookmarks?/i],
        path: (r) => `/${r === "Admin" ? "admin" : r === "Dev" ? "dev" : "user"}/saved-queries`,
        label: "Saved Queries",
    },
];

function detectNavIntent(text: string): { label: string; path: (role: string) => string } | null {
    const lower = text.toLowerCase();
    const hasNavKeyword = /\b(go to|open|show me|navigate to|take me to|open up|switch to|go)\b/i.test(lower);
    if (!hasNavKeyword && !/dashboard|query studio|sql editor|reports|settings|saved|audit|users/i.test(lower)) return null;
    for (const intent of NAV_INTENTS) {
        if (intent.patterns.some(p => p.test(lower))) {
            return { label: intent.label, path: intent.path };
        }
    }
    return null;
}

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

export default function FloatingChat() {
    const [open, setOpen] = useState(false);
    const [minimized, setMinimized] = useState(false);
    const [messages, setMessages] = useState<Message[]>(() => {
        const stored = getStoredHistory();
        if (stored.length > 0) return stored;
        return [
            {
                id: "welcome",
                role: "assistant",
                content: "Hi! I'm Nova ✨ — your SAP assistant.\n\nAsk me anything about your data, or try commands like:\n• **\"Go to Dashboard\"**\n• **\"Open Query Studio\"**\n• **\"Show me sales orders\"**",
                time: fmt(new Date()),
            },
        ];
    });
    const [input, setInput] = useState("");
    const [convId, setConvId] = useState<string | undefined>();
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const navigate = useNavigate();
    const { user } = useAuth();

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

    // Focus input when opened
    useEffect(() => {
        if (open && !minimized) {
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [open, minimized]);

    const sendMessage = async (text: string) => {
        if (!text.trim() || loading) return;

        // Check for navigation intent FIRST
        const navIntent = detectNavIntent(text);

        const userMsg: Message = {
            id: Date.now() + "-u",
            role: "user",
            content: text.trim(),
            time: fmt(new Date()),
        };

        if (navIntent) {
            const role = user?.role || "User";
            const path = navIntent.path(role);
            const navMsg: Message = {
                id: Date.now() + "-a",
                role: "assistant",
                content: `Opening **${navIntent.label}** for you right now!`,
                time: fmt(new Date()),
                navAction: { label: navIntent.label, path },
            };
            setMessages(prev => [...prev, userMsg, navMsg]);
            setInput("");
            // Navigate with a slight delay so user sees the message
            setTimeout(() => navigate(path), 600);
            return;
        }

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
            {/* Chat bubble button */}
            {!open && (
                <button
                    onClick={() => setOpen(true)}
                    className="chat-pulse"
                    style={{
                        position: "fixed",
                        bottom: 24,
                        right: 16,
                        width: 52,
                        height: 52,
                        borderRadius: "50%",
                        background: "linear-gradient(135deg, #0083C9, #06b6d4)",
                        color: "#fff",
                        border: "none",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 1000,
                        boxShadow: "0 4px 20px rgba(0, 131, 201, 0.5), 0 0 0 0 rgba(0,131,201,0.4)",
                        transition: "transform 0.15s ease",
                    }}
                    onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.1)")}
                    onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}
                    title="Chat with Nova"
                >
                    <img src="/chatbot.png" alt="Nova" style={{ width: 26, height: 26, objectFit: "contain" }} />
                </button>
            )}

            {/* Chat window */}
            {open && (
                <div
                    className="animate-fade-in"
                    style={{
                        position: "fixed",
                        bottom: 24,
                        right: 16,
                        width: 380,
                        height: minimized ? 56 : 540,
                        background: "var(--bg-secondary)",
                        border: "1px solid var(--border-active)",
                        borderRadius: 16,
                        boxShadow: "0 24px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.03)",
                        zIndex: 1000,
                        display: "flex",
                        flexDirection: "column",
                        overflow: "hidden",
                        transition: "height 0.2s ease",
                    }}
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
                            background: "linear-gradient(135deg, rgba(0,131,201,0.15), rgba(6,182,212,0.08))",
                            cursor: "pointer",
                        }}
                        onClick={() => minimized && setMinimized(false)}
                    >
                        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                            <div
                                style={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: "50%",
                                    background: "linear-gradient(135deg, #0083C9, #06b6d4)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    boxShadow: "0 0 12px rgba(0,131,201,0.5)",
                                }}
                            >
                                <img src="/chatbot.png" alt="Nova" style={{ width: 17, height: 17, objectFit: "contain" }} />
                            </div>
                            <div>
                                <div style={{ fontWeight: 700, fontSize: "0.88rem", color: "var(--text-primary)" }}>Nova</div>
                                <div style={{ fontSize: "0.66rem", color: "#06b6d4", display: "flex", alignItems: "center", gap: 4 }}>
                                    <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#10b981", display: "inline-block", boxShadow: "0 0 6px #10b981" }} />
                                    SAP Assistant · Navigation Enabled
                                </div>
                            </div>
                        </div>
                        <div style={{ display: "flex", gap: 4 }}>
                            <button
                                className="btn-ghost"
                                onClick={(e) => { e.stopPropagation(); setMinimized(!minimized); }}
                                style={{ padding: "4px 8px" }}
                                title={minimized ? "Expand" : "Minimize"}
                            >
                                <Minus size={14} />
                            </button>
                            <button
                                className="btn-ghost"
                                onClick={(e) => { e.stopPropagation(); setOpen(false); }}
                                style={{ padding: "4px 8px" }}
                                title="Close"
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
                                    padding: "14px 12px",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 10,
                                }}
                            >
                                {messages.map(msg => (
                                    <div
                                        key={msg.id}
                                        style={{
                                            display: "flex",
                                            flexDirection: msg.role === "user" ? "row-reverse" : "row",
                                            gap: 7,
                                            alignItems: "flex-end",
                                        }}
                                    >
                                        {msg.role === "assistant" && (
                                            <div
                                                style={{
                                                    width: 24,
                                                    height: 24,
                                                    borderRadius: "50%",
                                                    background: "linear-gradient(135deg, #0083C9, #06b6d4)",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    flexShrink: 0,
                                                    boxShadow: "0 0 8px rgba(0,131,201,0.4)",
                                                }}
                                            >
                                                <img src="/chatbot.png" alt="Nova" style={{ width: 13, height: 13, objectFit: "contain" }} />
                                            </div>
                                        )}
                                        <div style={{ maxWidth: "80%", display: "flex", flexDirection: "column", gap: 6 }}>
                                            <div
                                                style={{
                                                    padding: "9px 13px",
                                                    borderRadius: msg.role === "user"
                                                        ? "14px 14px 4px 14px"
                                                        : "14px 14px 14px 4px",
                                                    background: msg.role === "user"
                                                        ? "linear-gradient(135deg, #0083C9, #06b6d4)"
                                                        : "var(--bg-primary)",
                                                    border: msg.role === "user" ? "none" : "1px solid var(--border)",
                                                    fontSize: "0.82rem",
                                                    color: msg.role === "user" ? "#fff" : "var(--text-primary)",
                                                    lineHeight: 1.55,
                                                    whiteSpace: "pre-wrap",
                                                }}
                                            >
                                                {msg.loading ? (
                                                    <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                                                        <div className="spinner" style={{ width: 12, height: 12, borderWidth: 2, borderTopColor: "#06b6d4" }} />
                                                        <span style={{ color: "var(--text-muted)", fontSize: "0.78rem" }}>Nova is thinking…</span>
                                                    </div>
                                                ) : (
                                                    msg.content.replace(/\*\*(.*?)\*\*/g, '$1') // strip markdown bold for display
                                                )}
                                            </div>
                                            {/* Navigation action button */}
                                            {msg.navAction && (
                                                <button
                                                    onClick={() => navigate(msg.navAction!.path)}
                                                    style={{
                                                        alignSelf: "flex-start",
                                                        display: "flex", alignItems: "center", gap: 6,
                                                        padding: "6px 12px",
                                                        background: "linear-gradient(135deg, #0083C9, #06b6d4)",
                                                        border: "none", borderRadius: 20,
                                                        color: "#fff", fontSize: "0.75rem", fontWeight: 700,
                                                        cursor: "pointer",
                                                        boxShadow: "0 4px 12px rgba(0,131,201,0.4)",
                                                        transition: "all 0.2s",
                                                    }}
                                                    onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,131,201,0.6)"; }}
                                                    onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,131,201,0.4)"; }}
                                                >
                                                    <NavigationIcon size={12} /> Open {msg.navAction.label} →
                                                </button>
                                            )}
                                            <div style={{ fontSize: "0.62rem", color: "var(--text-muted)", paddingLeft: 4 }}>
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
                                    scrollbarWidth: "none",
                                }}
                            >
                                {QUICK_CHIPS.map(chip => (
                                    <button
                                        key={chip}
                                        className="chip"
                                        onClick={() => sendMessage(`Go to ${chip}`)}
                                        style={{
                                            flexShrink: 0, fontSize: "0.7rem", padding: "4px 11px",
                                            borderRadius: 20, whiteSpace: "nowrap",
                                            background: "rgba(0,131,201,0.08)",
                                            border: "1px solid rgba(0,131,201,0.2)",
                                            color: "#06b6d4",
                                            cursor: "pointer",
                                            transition: "all 0.15s",
                                        }}
                                        onMouseEnter={e => { e.currentTarget.style.background = "rgba(0,131,201,0.2)"; }}
                                        onMouseLeave={e => { e.currentTarget.style.background = "rgba(0,131,201,0.08)"; }}
                                    >
                                        {chip}
                                    </button>
                                ))}
                            </div>

                            {/* Input */}
                            <div
                                style={{
                                    display: "flex",
                                    gap: 7,
                                    padding: "10px 12px",
                                    borderTop: "1px solid var(--border)",
                                    flexShrink: 0,
                                    alignItems: "center",
                                }}
                            >
                                <div style={{ position: "relative", flex: 1 }}>
                                    <Sparkles size={12} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#06b6d4", opacity: 0.5 }} />
                                    <input
                                        ref={inputRef}
                                        className="input"
                                        value={input}
                                        onChange={e => setInput(e.target.value)}
                                        onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendMessage(input)}
                                        placeholder="Ask anything or say 'Go to Dashboard'…"
                                        style={{ fontSize: "0.82rem", padding: "8px 12px 8px 28px", width: "100%" }}
                                        disabled={loading}
                                    />
                                </div>
                                <button
                                    className="btn-primary"
                                    onClick={() => sendMessage(input)}
                                    disabled={!input.trim() || loading}
                                    style={{
                                        padding: "8px 12px",
                                        flexShrink: 0,
                                        borderRadius: 10,
                                        background: "linear-gradient(135deg, #0083C9, #06b6d4)",
                                        border: "none",
                                        boxShadow: "0 4px 12px rgba(0,131,201,0.3)",
                                    }}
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
