/* ═══════════════════════════════════════════════════
   MessageList — Renders all chat message types
   text, nav, data, chart, metric, inline, error
   ═══════════════════════════════════════════════════ */

import { motion } from "framer-motion";
import {
    ChevronRight, Database, BarChart3, ArrowRight,
    Code2, TrendingUp, AlertCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { HomeChatMessage } from "../../hooks/useHomeChat";

// ── Typing dots animation ────────────────────────────────

function TypingDots() {
    return (
        <div style={{ display: "flex", gap: 5, alignItems: "center", padding: "6px 0" }}>
            {[0, 1, 2].map(i => (
                <motion.div
                    key={i}
                    style={{
                        width: 8, height: 8, borderRadius: "50%",
                        background: "var(--accent-blue, #06b6d4)",
                    }}
                    animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.1, 0.8] }}
                    transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                />
            ))}
            <span style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginLeft: 6 }}>
                Nova is thinking…
            </span>
        </div>
    );
}

// ── Metric card ──────────────────────────────────────────

function MetricCard({ intent }: { intent: any }) {
    const value = intent.headline || intent.response_text;
    return (
        <div style={{
            background: "linear-gradient(135deg, rgba(0,131,201,0.08), rgba(6,182,212,0.04))",
            border: "1px solid rgba(0,131,201,0.2)",
            borderRadius: 14,
            padding: "20px 24px",
            marginTop: 10,
        }}>
            <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>
                <TrendingUp size={12} style={{ display: "inline", marginRight: 4, verticalAlign: "middle" }} />
                {intent.viz_title || "Result"}
            </div>
            <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--text-primary)", letterSpacing: "-0.02em" }}>
                {value}
            </div>
            {intent.viz_subtitle && (
                <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: 4 }}>
                    {intent.viz_subtitle}
                </div>
            )}
        </div>
    );
}

// ── Data result card ─────────────────────────────────────

function DataResultCard({ intent, rolePrefix }: { intent: any; rolePrefix: string }) {
    const navigate = useNavigate();
    const hasRows = (intent.sql_row_count ?? 0) > 0;

    return (
        <div style={{ marginTop: 10 }}>
            {/* Key insights */}
            {intent.key_insights?.length > 0 && (
                <div style={{ marginBottom: 12 }}>
                    {intent.key_insights.map((insight: string, i: number) => (
                        <div key={i} style={{
                            display: "flex", alignItems: "flex-start", gap: 8,
                            padding: "4px 0", fontSize: "0.88rem", color: "var(--text-secondary)",
                        }}>
                            <span style={{ color: "var(--accent-blue, #06b6d4)", fontSize: "0.7rem", marginTop: 3 }}>●</span>
                            {insight}
                        </div>
                    ))}
                </div>
            )}

            {/* Row count badge + view button */}
            {hasRows && (
                <div style={{
                    display: "flex", alignItems: "center", gap: 10,
                    marginTop: 8,
                }}>
                    <div style={{
                        display: "inline-flex", alignItems: "center", gap: 5,
                        padding: "5px 12px",
                        background: "rgba(16,185,129,0.08)",
                        border: "1px solid rgba(16,185,129,0.2)",
                        borderRadius: 20, fontSize: "0.74rem",
                        color: "#10b981", fontWeight: 700,
                    }}>
                        <Database size={11} />
                        {intent.sql_row_count?.toLocaleString()} records
                    </div>
                    <button
                        onClick={() => navigate(`/${rolePrefix}/query`)}
                        style={{
                            padding: "5px 14px",
                            background: "rgba(0,131,201,0.1)",
                            border: "1px solid rgba(0,131,201,0.25)",
                            borderRadius: 20, fontSize: "0.74rem",
                            color: "#0083C9", fontWeight: 700,
                            cursor: "pointer", display: "flex",
                            alignItems: "center", gap: 4,
                            fontFamily: "inherit",
                        }}
                    >
                        <BarChart3 size={11} /> View in Studio <ArrowRight size={10} />
                    </button>
                </div>
            )}

            {/* Collapsible SQL */}
            {intent.sql_query && (
                <details style={{ marginTop: 10 }}>
                    <summary style={{
                        cursor: "pointer", fontSize: "0.74rem",
                        color: "var(--text-muted)", userSelect: "none",
                        display: "flex", alignItems: "center", gap: 4,
                    }}>
                        <Code2 size={11} /> SQL used
                    </summary>
                    <pre style={{
                        marginTop: 6, padding: "10px 14px",
                        background: "rgba(0,0,0,0.3)",
                        border: "1px solid var(--border)",
                        borderRadius: 8, fontSize: "0.72rem",
                        color: "#06b6d4", overflowX: "auto",
                        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                        lineHeight: 1.5,
                    }}>
                        {intent.sql_query}
                    </pre>
                </details>
            )}
        </div>
    );
}

// ── Navigation card ──────────────────────────────────────

function NavCard({ intent, rolePrefix }: { intent: any; rolePrefix: string }) {
    const navigate = useNavigate();
    const pageNames: Record<string, string> = {
        dashboard: "Dashboard Overview",
        query: "AI Query Studio",
        reports: "My Reports",
        explorer: "Data Explorer",
        users: "User Management",
        settings: "Settings",
    };
    const label = pageNames[intent.target_page] || intent.target_page;

    // Build path
    const pathMap: Record<string, string> = {
        dashboard: `/${rolePrefix}/overview`,
        query: `/${rolePrefix}/query`,
        reports: `/${rolePrefix}/reports`,
        explorer: `/${rolePrefix}/explorer`,
        "saved-queries": `/${rolePrefix}/saved-queries`,
        users: `/admin/users`,
        settings: `/dev/settings`,
    };
    const path = pathMap[intent.target_page] || `/${rolePrefix}/${intent.target_page}`;

    return (
        <motion.button
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ scale: 1.02 }}
            onClick={() => navigate(path)}
            style={{
                marginTop: 12,
                display: "inline-flex", alignItems: "center", gap: 8,
                padding: "10px 20px",
                background: "linear-gradient(135deg, #0083C9, #06b6d4)",
                border: "none", borderRadius: 10,
                color: "#fff", fontSize: "0.84rem",
                fontWeight: 700, cursor: "pointer",
                boxShadow: "0 4px 16px rgba(0,131,201,0.3)",
                fontFamily: "inherit",
            }}
        >
            Open {label} <ChevronRight size={14} />
        </motion.button>
    );
}

// ── Error card ───────────────────────────────────────────

function ErrorContent() {
    return (
        <div style={{
            display: "flex", alignItems: "center", gap: 6,
            color: "var(--accent-rose, #f43f5e)",
            fontSize: "0.78rem", marginTop: 4,
        }}>
            <AlertCircle size={13} />
            Something went wrong. Try again or rephrase your question.
        </div>
    );
}

// ── Main MessageList component ───────────────────────────

interface Props {
    messages: HomeChatMessage[];
    firstName: string;
    rolePrefix: string;
    onChipClick: (text: string) => void;
    messagesEndRef: React.RefObject<HTMLDivElement | null>;
}

export default function MessageList({
    messages, firstName, rolePrefix, onChipClick, messagesEndRef,
}: Props) {
    return (
        <div style={{
            flex: 1,
            overflowY: "auto",
            padding: "20px 0",
            display: "flex",
            flexDirection: "column",
            gap: 0,
        }}>
            {messages.map(msg => (
                <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    style={{
                        padding: "18px 0",
                        borderBottom: "1px solid rgba(255,255,255,0.03)",
                        maxWidth: 780,
                        margin: "0 auto",
                        width: "100%",
                        paddingLeft: 28,
                        paddingRight: 28,
                    }}
                >
                    <div style={{ display: "flex", gap: 14 }}>
                        {/* Avatar */}
                        <div style={{ flexShrink: 0, paddingTop: 2 }}>
                            {msg.role === "user" ? (
                                <div style={{
                                    width: 30, height: 30, borderRadius: 8,
                                    background: "var(--bg-card)",
                                    border: "1px solid var(--border)",
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    fontSize: "0.78rem", fontWeight: 800, color: "var(--text-primary)",
                                }}>
                                    {firstName[0]?.toUpperCase() || "U"}
                                </div>
                            ) : (
                                <div style={{
                                    width: 30, height: 30, borderRadius: 8,
                                    background: "#0a0a0a",
                                    border: "1px solid rgba(0,131,201,0.3)",
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    overflow: "hidden",
                                }}>
                                    <img src="/taochi.svg" alt="TAI" style={{ width: 20, height: 20, objectFit: "contain" }} />
                                </div>
                            )}
                        </div>

                        {/* Content */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                            {/* Name + time */}
                            <div style={{
                                fontSize: "0.78rem", fontWeight: 700,
                                color: msg.role === "user" ? "var(--text-primary)" : "#06b6d4",
                                marginBottom: 6, display: "flex", alignItems: "center", gap: 8,
                            }}>
                                {msg.role === "user" ? firstName : "Nova"}
                                <span style={{ fontWeight: 400, color: "var(--text-muted)", fontSize: "0.7rem" }}>
                                    {msg.time}
                                    {msg.intent?.execution_ms ? ` · ${Math.round(msg.intent.execution_ms)}ms` : ""}
                                </span>
                            </div>

                            {/* Message body */}
                            {msg.loading ? (
                                <TypingDots />
                            ) : (
                                <>
                                    <div style={{
                                        fontSize: "0.92rem",
                                        color: "var(--text-primary)",
                                        lineHeight: 1.7,
                                        whiteSpace: "pre-wrap",
                                        wordBreak: "break-word",
                                    }}>
                                        {msg.content}
                                    </div>

                                    {/* Type-specific rendering */}
                                    {msg.type === "metric" && msg.intent && (
                                        <MetricCard intent={msg.intent} />
                                    )}

                                    {(msg.type === "data" || msg.type === "chart") && msg.intent && (
                                        <DataResultCard intent={msg.intent} rolePrefix={rolePrefix} />
                                    )}

                                    {msg.type === "nav" && msg.intent && (
                                        <NavCard intent={msg.intent} rolePrefix={rolePrefix} />
                                    )}

                                    {msg.type === "error" && <ErrorContent />}

                                    {/* Follow-up chips */}
                                    {msg.intent?.follow_ups && msg.intent.follow_ups.length > 0 && (
                                        <div style={{
                                            display: "flex", gap: 6, marginTop: 14, flexWrap: "wrap",
                                        }}>
                                            {msg.intent.follow_ups.map((chip: string, i: number) => (
                                                <button
                                                    key={i}
                                                    onClick={() => onChipClick(chip)}
                                                    style={{
                                                        background: "var(--bg-card)",
                                                        border: "1px solid var(--border)",
                                                        borderRadius: 20,
                                                        padding: "5px 14px",
                                                        fontSize: "0.76rem",
                                                        color: "var(--text-secondary)",
                                                        cursor: "pointer",
                                                        fontFamily: "inherit",
                                                        transition: "all 0.15s",
                                                    }}
                                                    onMouseEnter={e => {
                                                        e.currentTarget.style.borderColor = "rgba(0,131,201,0.4)";
                                                        e.currentTarget.style.color = "#06b6d4";
                                                    }}
                                                    onMouseLeave={e => {
                                                        e.currentTarget.style.borderColor = "var(--border)";
                                                        e.currentTarget.style.color = "var(--text-secondary)";
                                                    }}
                                                >
                                                    {chip}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </motion.div>
            ))}

            <div ref={messagesEndRef} />
        </div>
    );
}
