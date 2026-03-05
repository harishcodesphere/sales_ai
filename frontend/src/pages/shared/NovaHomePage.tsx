/* ═══════════════════════════════════════════════════════════════
   NovaHomePage — Full-screen AI Chat Home (Claude-style)
   The main landing screen after login.
   • Chat is the interface — no popups, no widgets
   • Type naturally: asks data → shows answer
   • Type "dashboard", "query studio" etc → navigates there
   ═══════════════════════════════════════════════════════════════ */

import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { sendChatMessage } from "../../api/client";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowUp, Sparkles, LayoutDashboard, Search,
    FileText, Database, Settings, RefreshCw,
    ChevronRight, BarChart3, Brain, Zap,
} from "lucide-react";

interface ChatMessage {
    id: string;
    role: "user" | "assistant";
    content: string;
    time: string;
    loading?: boolean;
    type?: "data" | "nav" | "text";
    rows?: number;
    navTarget?: { label: string; path: string; icon: React.ReactNode };
}

// ── Navigation intent detection ────────────────────────────────
const NAV_RULES: { patterns: RegExp[]; label: string; icon: React.ReactNode; pathFn: (r: string) => string }[] = [
    { patterns: [/\bdashboard\b/i, /\boverview\b/i, /\bhome\b/i], label: "Dashboard", icon: <LayoutDashboard size={16} />, pathFn: r => `/${r}/overview` },
    { patterns: [/\bquery studio\b/i, /\bai query\b/i, /\bquery\b/i, /\bask sap\b/i], label: "AI Query Studio", icon: <Search size={16} />, pathFn: r => `/${r}/query` },
    { patterns: [/\breports?\b/i, /\bmy reports\b/i], label: "My Reports", icon: <FileText size={16} />, pathFn: r => `/${r}/reports` },
    { patterns: [/\bsql editor\b/i, /\bsql\b/i, /\bdata explorer\b/i, /\bexplorer\b/i], label: "Data Explorer", icon: <Database size={16} />, pathFn: r => `/${r}/explorer` },
    { patterns: [/\bsettings?\b/i, /\bprofile\b/i], label: "Settings", icon: <Settings size={16} />, pathFn: () => "/settings" },
    { patterns: [/\busers?\b/i, /\buser management\b/i], label: "User Management", icon: <LayoutDashboard size={16} />, pathFn: () => "/admin/users" },
];

const NAV_TRIGGERS = /\b(open|go to|show|take me to|navigate to|switch to|launch|jump to)\b/i;

function detectNav(text: string, rolePrefix: string): { label: string; path: string; icon: React.ReactNode } | null {
    const hasIntent = NAV_TRIGGERS.test(text);
    for (const rule of NAV_RULES) {
        if (rule.patterns.some(p => p.test(text))) {
            // If there's an explicit nav verb OR the message IS the nav target
            if (hasIntent || text.trim().split(" ").length <= 3) {
                return { label: rule.label, path: rule.pathFn(rolePrefix), icon: rule.icon };
            }
        }
    }
    return null;
}

// ── Quick action tiles ─────────────────────────────────────────
const QUICK_ACTIONS = [
    { label: "Dashboard Overview", sub: "Key metrics & charts", icon: LayoutDashboard, color: "#0083C9", nav: "Go to Dashboard" },
    { label: "AI Query Studio", sub: "Ask your SAP data anything", icon: Brain, color: "#7c3aed", nav: "Go to Query Studio" },
    { label: "Sales Analytics", sub: "Orders, revenue, customers", icon: BarChart3, color: "#10b981", nav: "Show me total revenue this month" },
    { label: "Query Reports", sub: "Saved & scheduled reports", icon: FileText, color: "#f59e0b", nav: "Go to My Reports" },
];

// ── Greeting by time ───────────────────────────────────────────
function getGreeting(name: string) {
    const h = new Date().getHours();
    const time = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
    return `${time}, ${name}`;
}

function fmt(d: Date) {
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// ── Animated typing dots ───────────────────────────────────────
function TypingDots() {
    return (
        <div style={{ display: "flex", gap: 4, alignItems: "center", padding: "4px 0" }}>
            {[0, 1, 2].map(i => (
                <motion.div
                    key={i}
                    style={{ width: 7, height: 7, borderRadius: "50%", background: "#06b6d4" }}
                    animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1, 0.8] }}
                    transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                />
            ))}
        </div>
    );
}

// ── Main Component ─────────────────────────────────────────────
export default function NovaHomePage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [convId, setConvId] = useState<string | undefined>();
    const [showChat, setShowChat] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);

    const rolePrefix = user?.role === "Admin" ? "admin" : user?.role === "Dev" ? "dev" : "user";
    const firstName = user?.first_name || "there";

    useEffect(() => {
        if (showChat) messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, showChat]);

    const sendMessage = useCallback(async (text: string) => {
        if (!text.trim() || loading) return;
        setShowChat(true);

        const navTarget = detectNav(text.trim(), rolePrefix);

        const userMsg: ChatMessage = {
            id: Date.now() + "-u",
            role: "user",
            content: text.trim(),
            time: fmt(new Date()),
        };

        if (navTarget) {
            const navMsg: ChatMessage = {
                id: Date.now() + "-nav",
                role: "assistant",
                content: `Sure! Taking you to **${navTarget.label}** right now.`,
                time: fmt(new Date()),
                type: "nav",
                navTarget,
            };
            setMessages(prev => [...prev, userMsg, navMsg]);
            setInput("");
            setTimeout(() => navigate(navTarget.path), 700);
            return;
        }

        const loadingMsg: ChatMessage = {
            id: Date.now() + "-l",
            role: "assistant",
            content: "",
            time: fmt(new Date()),
            loading: true,
        };

        setMessages(prev => [...prev, userMsg, loadingMsg]);
        setInput("");
        setLoading(true);

        try {
            const res = await sendChatMessage(text.trim(), convId, []);
            setConvId(res.conversation_id);

            const answer = res.chat_response || res.headline || res.full_answer || "I processed your query.";
            const hasData = (res.sql_row_count ?? 0) > 0;

            const assistantMsg: ChatMessage = {
                id: Date.now() + "-a",
                role: "assistant",
                content: answer,
                time: fmt(new Date()),
                type: hasData ? "data" : "text",
                rows: res.sql_row_count,
            };
            setMessages(prev => prev.filter(m => !m.loading).concat(assistantMsg));
        } catch {
            setMessages(prev => prev.filter(m => !m.loading).concat({
                id: Date.now() + "-err",
                role: "assistant",
                content: "Sorry, I couldn't process that right now. Please try again.",
                time: fmt(new Date()),
            }));
        } finally {
            setLoading(false);
        }
    }, [loading, convId, rolePrefix, navigate]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage(input);
        }
    };

    return (
        <div style={{
            display: "flex",
            flexDirection: "column",
            height: "calc(100vh - var(--topbar-height))",
            background: "var(--bg-primary)",
            position: "relative",
            overflow: "hidden",
        }}>
            {/* Ambient glow */}
            <div style={{ position: "absolute", top: "20%", left: "30%", width: 500, height: 500, background: "radial-gradient(circle, rgba(0,131,201,0.06) 0%, transparent 70%)", pointerEvents: "none" }} />
            <div style={{ position: "absolute", bottom: "10%", right: "20%", width: 400, height: 400, background: "radial-gradient(circle, rgba(124,58,237,0.05) 0%, transparent 70%)", pointerEvents: "none" }} />

            {/* ── Messages or Welcome Screen ─────────────────── */}
            <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column" }}>
                <AnimatePresence mode="wait">
                    {!showChat ? (
                        /* ── Empty State / Welcome ── */
                        <motion.div
                            key="welcome"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.4 }}
                            style={{
                                flex: 1,
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                padding: "40px 24px",
                                maxWidth: 720,
                                margin: "0 auto",
                                width: "100%",
                            }}
                        >
                            {/* Nova icon */}
                            <motion.div
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
                                style={{ marginBottom: 28 }}
                            >
                                <div style={{
                                    width: 64, height: 64, borderRadius: "50%",
                                    background: "linear-gradient(135deg, #0083C9, #7c3aed)",
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    boxShadow: "0 0 40px rgba(0,131,201,0.3), 0 0 80px rgba(124,58,237,0.15)",
                                }}>
                                    <img src="/chatbot.png" alt="Nova" style={{ width: 34, height: 34, objectFit: "contain" }} />
                                </div>
                            </motion.div>

                            {/* Greeting */}
                            <motion.h1
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                style={{
                                    fontSize: "clamp(1.6rem, 3vw, 2.2rem)",
                                    fontWeight: 800,
                                    color: "var(--text-primary)",
                                    textAlign: "center",
                                    marginBottom: 8,
                                    letterSpacing: "-0.03em",
                                    fontFamily: "var(--font-heading)",
                                }}
                            >
                                {getGreeting(firstName)} ✨
                            </motion.h1>

                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.3 }}
                                style={{
                                    color: "var(--text-muted)",
                                    fontSize: "1rem",
                                    textAlign: "center",
                                    marginBottom: 40,
                                    maxWidth: 420,
                                    lineHeight: 1.6,
                                }}
                            >
                                I'm Nova — your SAP intelligence assistant. Ask me anything about your business data, or navigate anywhere.
                            </motion.p>

                            {/* Quick action tiles */}
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 }}
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: "repeat(2, 1fr)",
                                    gap: 12,
                                    width: "100%",
                                    marginBottom: 32,
                                }}
                            >
                                {QUICK_ACTIONS.map((action) => (
                                    <button
                                        key={action.label}
                                        onClick={() => sendMessage(action.nav)}
                                        style={{
                                            background: "var(--bg-card)",
                                            border: "1px solid var(--border)",
                                            borderRadius: 14,
                                            padding: "16px 18px",
                                            cursor: "pointer",
                                            textAlign: "left",
                                            display: "flex",
                                            alignItems: "flex-start",
                                            gap: 12,
                                            transition: "all 0.2s",
                                            position: "relative",
                                            overflow: "hidden",
                                        }}
                                        onMouseEnter={e => {
                                            e.currentTarget.style.borderColor = action.color + "60";
                                            e.currentTarget.style.transform = "translateY(-2px)";
                                            e.currentTarget.style.boxShadow = `0 8px 24px ${action.color}15`;
                                        }}
                                        onMouseLeave={e => {
                                            e.currentTarget.style.borderColor = "var(--border)";
                                            e.currentTarget.style.transform = "none";
                                            e.currentTarget.style.boxShadow = "none";
                                        }}
                                    >
                                        <div style={{
                                            width: 36, height: 36, borderRadius: 10,
                                            background: action.color + "18",
                                            border: `1px solid ${action.color}30`,
                                            display: "flex", alignItems: "center", justifyContent: "center",
                                            color: action.color, flexShrink: 0,
                                        }}>
                                            <action.icon size={18} />
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 700, fontSize: "0.88rem", color: "var(--text-primary)", marginBottom: 3 }}>
                                                {action.label}
                                            </div>
                                            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", lineHeight: 1.4 }}>
                                                {action.sub}
                                            </div>
                                        </div>
                                        <ChevronRight
                                            size={14}
                                            style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", opacity: 0.5 }}
                                        />
                                    </button>
                                ))}
                            </motion.div>

                            {/* Suggestion chips */}
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.5 }}
                                style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}
                            >
                                {["Total revenue this quarter", "Top 10 customers", "List open purchase orders", "Show me material types"].map(prompt => (
                                    <button
                                        key={prompt}
                                        onClick={() => sendMessage(prompt)}
                                        style={{
                                            background: "rgba(0,131,201,0.06)",
                                            border: "1px solid rgba(0,131,201,0.2)",
                                            borderRadius: 20,
                                            padding: "6px 14px",
                                            fontSize: "0.78rem",
                                            color: "#06b6d4",
                                            cursor: "pointer",
                                            transition: "all 0.15s",
                                            fontFamily: "inherit",
                                        }}
                                        onMouseEnter={e => { e.currentTarget.style.background = "rgba(0,131,201,0.15)"; }}
                                        onMouseLeave={e => { e.currentTarget.style.background = "rgba(0,131,201,0.06)"; }}
                                    >
                                        {prompt}
                                    </button>
                                ))}
                            </motion.div>
                        </motion.div>
                    ) : (
                        /* ── Chat Messages ── */
                        <motion.div
                            key="chat"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            style={{
                                flex: 1,
                                padding: "24px 0",
                                display: "flex",
                                flexDirection: "column",
                                gap: 0,
                            }}
                        >
                            {messages.map((msg) => (
                                <motion.div
                                    key={msg.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.25 }}
                                    style={{
                                        padding: "16px 0",
                                        borderBottom: "1px solid rgba(255,255,255,0.03)",
                                        display: "flex",
                                        gap: 16,
                                        maxWidth: 760,
                                        margin: "0 auto",
                                        width: "100%",
                                        paddingLeft: 24,
                                        paddingRight: 24,
                                    }}
                                >
                                    {/* Avatar */}
                                    <div style={{ flexShrink: 0, paddingTop: 2 }}>
                                        {msg.role === "user" ? (
                                            <div style={{
                                                width: 32, height: 32, borderRadius: "50%",
                                                background: "linear-gradient(135deg, #0083C9, #06b6d4)",
                                                display: "flex", alignItems: "center", justifyContent: "center",
                                                fontSize: "0.85rem", fontWeight: 800, color: "#fff",
                                            }}>
                                                {firstName[0]?.toUpperCase()}
                                            </div>
                                        ) : (
                                            <div style={{
                                                width: 32, height: 32, borderRadius: "50%",
                                                background: "linear-gradient(135deg, #0083C9, #7c3aed)",
                                                display: "flex", alignItems: "center", justifyContent: "center",
                                                boxShadow: "0 0 12px rgba(0,131,201,0.3)",
                                            }}>
                                                <img src="/chatbot.png" alt="Nova" style={{ width: 17, height: 17, objectFit: "contain" }} />
                                            </div>
                                        )}
                                    </div>

                                    {/* Content */}
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--text-muted)", marginBottom: 6 }}>
                                            {msg.role === "user" ? firstName : "Nova"}
                                            <span style={{ fontWeight: 400, marginLeft: 8, opacity: 0.5 }}>{msg.time}</span>
                                        </div>

                                        {msg.loading ? (
                                            <TypingDots />
                                        ) : (
                                            <>
                                                <div style={{
                                                    fontSize: "0.95rem",
                                                    color: "var(--text-primary)",
                                                    lineHeight: 1.7,
                                                    whiteSpace: "pre-wrap",
                                                    wordBreak: "break-word",
                                                }}>
                                                    {msg.content}
                                                </div>

                                                {/* Data badge */}
                                                {msg.type === "data" && msg.rows && (
                                                    <div style={{
                                                        display: "inline-flex", alignItems: "center", gap: 6,
                                                        marginTop: 10, padding: "4px 12px",
                                                        background: "rgba(16,185,129,0.08)",
                                                        border: "1px solid rgba(16,185,129,0.2)",
                                                        borderRadius: 20, fontSize: "0.72rem",
                                                        color: "#10b981", fontWeight: 700,
                                                    }}>
                                                        <Database size={11} />
                                                        {msg.rows.toLocaleString()} records found
                                                        <button
                                                            onClick={() => navigate(`/${rolePrefix}/query`)}
                                                            style={{
                                                                marginLeft: 6, padding: "2px 8px",
                                                                background: "#10b981", border: "none",
                                                                borderRadius: 10, color: "#000",
                                                                fontSize: "0.68rem", fontWeight: 800,
                                                                cursor: "pointer",
                                                            }}
                                                        >
                                                            View Full →
                                                        </button>
                                                    </div>
                                                )}

                                                {/* Nav action */}
                                                {msg.type === "nav" && msg.navTarget && (
                                                    <motion.button
                                                        initial={{ scale: 0.9, opacity: 0 }}
                                                        animate={{ scale: 1, opacity: 1 }}
                                                        whileHover={{ scale: 1.03 }}
                                                        onClick={() => navigate(msg.navTarget!.path)}
                                                        style={{
                                                            marginTop: 12,
                                                            display: "inline-flex", alignItems: "center", gap: 8,
                                                            padding: "10px 18px",
                                                            background: "linear-gradient(135deg, #0083C9, #06b6d4)",
                                                            border: "none", borderRadius: 12,
                                                            color: "#fff", fontSize: "0.84rem",
                                                            fontWeight: 700, cursor: "pointer",
                                                            boxShadow: "0 4px 16px rgba(0,131,201,0.35)",
                                                            fontFamily: "inherit",
                                                        }}
                                                    >
                                                        {msg.navTarget.icon}
                                                        Open {msg.navTarget.label}
                                                        <ChevronRight size={14} />
                                                    </motion.button>
                                                )}
                                            </>
                                        )}
                                    </div>
                                </motion.div>
                            ))}

                            {/* Action: Go back to home (only when chatting) */}
                            <div style={{ maxWidth: 760, margin: "12px auto 0", width: "100%", paddingLeft: 24, paddingRight: 24 }}>
                                <button
                                    onClick={() => { setShowChat(false); setMessages([]); setConvId(undefined); }}
                                    style={{
                                        background: "none", border: "1px solid var(--border)",
                                        borderRadius: 8, padding: "5px 12px",
                                        color: "var(--text-muted)", fontSize: "0.72rem",
                                        cursor: "pointer", display: "flex", alignItems: "center", gap: 5,
                                        transition: "all 0.15s", fontFamily: "inherit",
                                    }}
                                    onMouseEnter={e => { e.currentTarget.style.color = "var(--text-primary)"; }}
                                    onMouseLeave={e => { e.currentTarget.style.color = "var(--text-muted)"; }}
                                >
                                    <RefreshCw size={11} /> New conversation
                                </button>
                            </div>

                            <div ref={messagesEndRef} />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* ── Fixed bottom input bar ────────────────────────── */}
            <div style={{
                borderTop: "1px solid var(--border)",
                background: "var(--bg-secondary)",
                padding: "16px 24px",
                flexShrink: 0,
            }}>
                <div style={{ maxWidth: 760, margin: "0 auto" }}>
                    {/* Input box */}
                    <div style={{
                        background: "var(--bg-card)",
                        border: "1px solid var(--border)",
                        borderRadius: 16,
                        padding: "12px 14px",
                        display: "flex",
                        alignItems: "flex-end",
                        gap: 10,
                        transition: "border-color 0.2s, box-shadow 0.2s",
                        boxShadow: "0 2px 12px rgba(0,0,0,0.2)",
                    }}
                        onFocus={() => { }}
                    >
                        <Sparkles size={16} style={{ color: "#06b6d4", flexShrink: 0, marginBottom: 4, opacity: 0.7 }} />
                        <textarea
                            ref={inputRef}
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Ask Nova anything, or say 'Go to Dashboard'…"
                            rows={1}
                            style={{
                                flex: 1,
                                background: "none",
                                border: "none",
                                outline: "none",
                                resize: "none",
                                fontSize: "0.95rem",
                                color: "var(--text-primary)",
                                fontFamily: "inherit",
                                lineHeight: 1.5,
                                maxHeight: 120,
                                overflowY: "auto",
                            }}
                            onInput={e => {
                                const t = e.currentTarget;
                                t.style.height = "auto";
                                t.style.height = Math.min(t.scrollHeight, 120) + "px";
                            }}
                            disabled={loading}
                        />
                        <button
                            onClick={() => sendMessage(input)}
                            disabled={!input.trim() || loading}
                            style={{
                                width: 34, height: 34, borderRadius: "50%",
                                background: input.trim() ? "linear-gradient(135deg, #0083C9, #06b6d4)" : "var(--bg-secondary)",
                                border: "none", cursor: input.trim() ? "pointer" : "default",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                color: input.trim() ? "#fff" : "var(--text-muted)",
                                transition: "all 0.2s",
                                flexShrink: 0,
                                boxShadow: input.trim() ? "0 4px 12px rgba(0,131,201,0.4)" : "none",
                            }}
                        >
                            {loading ? <div className="spinner" style={{ width: 14, height: 14, borderWidth: 2, borderTopColor: "#fff" }} /> : <ArrowUp size={16} />}
                        </button>
                    </div>

                    {/* Hint */}
                    <div style={{
                        display: "flex", gap: 16, marginTop: 8,
                        justifyContent: "center", flexWrap: "wrap",
                    }}>
                        {[
                            { icon: <Zap size={10} />, text: "AI-powered SAP queries" },
                            { icon: <LayoutDashboard size={10} />, text: "Navigate by voice" },
                            { icon: <Brain size={10} />, text: "Natural language interface" },
                        ].map(hint => (
                            <div key={hint.text} style={{
                                display: "flex", alignItems: "center", gap: 4,
                                fontSize: "0.68rem", color: "var(--text-muted)",
                            }}>
                                {hint.icon}
                                {hint.text}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
