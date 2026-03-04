/* ═══════════════════════════════════════════════════
   QueryStudioPage — AI-powered natural language queries
   Layout: Results (Left) | Chat Input (Right)
   ═══════════════════════════════════════════════════ */

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Clock,
    Rows3,
    Sparkles,
    Download,
    Brain,
} from "lucide-react";
import ChartTabs from "../Charts/ChartTabs";
import DynamicChart from "../Charts/DynamicChart";
import PayloadViewer from "./PayloadViewer";
import { sendChatMessage, fetchSuggestions } from "../../api/client";
import type { ChatResponse } from "../../types";

const TYPING_EXAMPLES = [
    "How many sales orders are there?",
    "Show top 10 customers by order value",
    "What is total revenue this quarter?",
    "List all open purchase orders",
    "Show me materials by type",
];

export default function QueryStudioPage() {
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(false);
    const [response, setResponse] = useState<ChatResponse | null>(null);
    const [queryError, setQueryError] = useState<string | null>(null);
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [chartType, setChartType] = useState("bar");
    const [placeholderIdx, setPlaceholderIdx] = useState(0);
    const [typingText, setTypingText] = useState("");
    const inputRef = useRef<HTMLInputElement>(null);

    // Conversational memory
    const [convId, setConvId] = useState<string | undefined>(undefined);
    const [chatHistory, setChatHistory] = useState<Record<string, unknown>[]>([]);

    // Typing animation
    useEffect(() => {
        const target = TYPING_EXAMPLES[placeholderIdx];
        let charIdx = 0;
        let deleting = false;
        let timeout: ReturnType<typeof setTimeout>;

        const tick = () => {
            if (!deleting) {
                setTypingText(target.slice(0, charIdx + 1));
                charIdx++;
                if (charIdx >= target.length) {
                    timeout = setTimeout(() => {
                        deleting = true;
                        tick();
                    }, 2000);
                    return;
                }
                timeout = setTimeout(tick, 50 + Math.random() * 40);
            } else {
                setTypingText(target.slice(0, charIdx));
                charIdx--;
                if (charIdx <= 0) {
                    setPlaceholderIdx((prev) => (prev + 1) % TYPING_EXAMPLES.length);
                    return;
                }
                timeout = setTimeout(tick, 25);
            }
        };

        timeout = setTimeout(tick, 500);
        return () => clearTimeout(timeout);
    }, [placeholderIdx]);

    // Load suggestions
    useEffect(() => {
        fetchSuggestions()
            .then((r) => setSuggestions(r.suggestions))
            .catch(() => { });
    }, []);

    const handleSubmit = async (forcedQuery?: string) => {
        const q = forcedQuery || query;
        if (!q.trim() || loading) return;
        setLoading(true);
        setResponse(null);
        setQueryError(null);
        try {
            const res = await sendChatMessage(q.trim(), convId, chatHistory);
            setConvId(res.conversation_id);
            setChatHistory(prev => [
                ...prev,
                { role: "user", content: q.trim() },
                { role: "assistant", content: res.headline || res.chat_response || "SQL executed" }
            ]);
            setResponse(res);
            if (res.suggested_viz) setChartType(res.suggested_viz);
            setQuery(""); // Clear input after success
        } catch (err: unknown) {
            setResponse(null);
            setQueryError(err instanceof Error ? err.message : "Request failed");
        } finally {
            setLoading(false);
        }
    };


    const exportCSV = () => {
        if (!response?.sql_rows || !response.sql_columns) return;
        const header = response.sql_columns.join(",");
        const rows = response.sql_rows.map((r) =>
            response.sql_columns!.map((c) => `"${String(r[c] ?? "")}"`).join(",")
        );
        const csv = [header, ...rows].join("\n");
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "query_results.csv";
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div style={{ display: "flex", gap: "16px", alignItems: "flex-start", minHeight: "calc(100vh - 120px)", maxWidth: "100%", paddingBottom: "100px" }}>

            {/* Left Column — Results (Fills space) */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "20px", minWidth: 0 }}>
                {loading && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="glass-card-static"
                        style={{ padding: "40px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}
                    >
                        <div className="spinner spinner-lg" />
                        <div style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>TAI is analyzing your question…</div>
                    </motion.div>
                )}

                {queryError && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card-p" style={{ border: "1px solid rgba(239,68,68,0.2)", background: "rgba(239,68,68,0.05)", color: "var(--error)" }}>
                        ❌ {queryError}
                    </motion.div>
                )}

                {!loading && !response && !queryError && (
                    <div style={{ padding: "100px 40px", textAlign: "center", color: "var(--text-tertiary)" }}>
                        <Brain size={48} style={{ opacity: 0.2, marginBottom: 16 }} />
                        <p style={{ fontSize: "1.1rem", fontWeight: 500 }}>Results will appear here...</p>
                    </div>
                )}

                <AnimatePresence>
                    {response && !loading && (
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                            {/* Answer Card */}
                            <div className="glass-card-static" style={{ padding: "20px" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "16px" }}>
                                    <div style={{ width: 28, height: 28, borderRadius: "8px", background: "var(--accent-gradient)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                        <Sparkles size={14} color="white" />
                                    </div>
                                    <span style={{ fontWeight: 600, fontSize: "0.85rem", color: "var(--text-secondary)" }}>TAI Agent</span>
                                </div>

                                {response.headline && <h2 style={{ fontFamily: "var(--font-heading)", fontSize: "1.2rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "10px" }}>{response.headline}</h2>}
                                {response.full_answer && <p style={{ color: "var(--text-secondary)", fontSize: "0.88rem", lineHeight: 1.5, marginBottom: "16px" }}>{response.full_answer}</p>}
                                {response.chat_response && !response.headline && <p style={{ color: "var(--text-secondary)", fontSize: "0.88rem", lineHeight: 1.5, marginBottom: "16px" }}>{response.chat_response}</p>}

                                {response.key_insights.length > 0 && (
                                    <div style={{ marginBottom: "16px" }}>
                                        {response.key_insights.map((insight, i) => (
                                            <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "8px", marginBottom: "6px", fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                                                <span style={{ color: "var(--accent-primary)", fontWeight: 700 }}>•</span>
                                                {insight}
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: 12 }}>
                                    {response.sql_execution_ms > 0 && <span className="badge badge-success" style={{ fontSize: '0.65rem' }}><Clock size={10} style={{ marginRight: 4 }} />{response.sql_execution_ms.toFixed(0)}ms</span>}
                                    {response.sql_row_count > 0 && <span className="badge badge-success" style={{ fontSize: '0.65rem' }}><Rows3 size={10} style={{ marginRight: 4 }} />{response.sql_row_count.toLocaleString()} rows</span>}
                                </div>
                            </div>

                            {/* Visualization */}
                            {response.sql_rows && response.sql_rows.length > 0 && (
                                <div className="glass-card-static" style={{ padding: "20px" }}>
                                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                                        <ChartTabs active={chartType} onChange={setChartType} />
                                        <button className="btn-ghost" style={{ fontSize: '0.75rem' }} onClick={exportCSV}><Download size={12} /> CSV</button>
                                    </div>

                                    {chartType === "table" ? (
                                        <div style={{ overflowX: "auto", maxHeight: "400px" }}>
                                            <table className="data-table" style={{ fontSize: '0.8rem' }}>
                                                <thead>
                                                    <tr>{response.sql_columns?.map(col => <th key={col}>{col}</th>)}</tr>
                                                </thead>
                                                <tbody>
                                                    {response.sql_rows.slice(0, 50).map((row, i) => (
                                                        <tr key={i}>
                                                            {response.sql_columns?.map(col => {
                                                                const isPayload = col === "PAYLOAD" || col === "payload";
                                                                return (
                                                                    <td key={col} data-col={col}>
                                                                        {isPayload ? <PayloadViewer data={row[col]} /> : String(row[col] ?? "")}
                                                                    </td>
                                                                );
                                                            })}
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div style={{ height: "350px" }}>
                                            <DynamicChart
                                                type={chartType}
                                                data={response.sql_rows}
                                                columns={response.sql_columns || []}
                                                xAxis={response.viz_x_axis || undefined}
                                                yAxis={response.viz_y_axis || undefined}
                                                title={response.viz_title || undefined}
                                            />
                                        </div>
                                    )}
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Right Column — Chat Input (Reduced width to prevent clipping) */}
            <div style={{ width: "230px", flexShrink: 0, position: "sticky", top: "24px" }}>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <div className="glass-card-static" style={{ padding: "20px", position: "relative", overflow: "hidden" }}>
                        <div className="gradient-blob gradient-blob-primary" style={{ width: 150, height: 150, top: -75, right: -75 }} />

                        <div style={{ position: "relative", zIndex: 1 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
                                <Brain size={20} color="var(--accent-primary)" />
                                <span style={{ fontWeight: 700, fontSize: "1.1rem" }}>Ask Question</span>
                            </div>

                            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                                <textarea
                                    ref={inputRef as any}
                                    className="glass-input"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), handleSubmit())}
                                    placeholder={typingText + "│"}
                                    style={{
                                        width: "100%",
                                        height: "120px",
                                        padding: "16px",
                                        fontSize: "0.95rem",
                                        borderRadius: "var(--radius-lg)",
                                        background: "rgba(0,0,0,0.4)",
                                        border: "1px solid var(--border-color)",
                                        color: "white",
                                        resize: "none"
                                    }}
                                />
                                <button
                                    className="btn-gradient"
                                    onClick={() => handleSubmit()}
                                    disabled={loading}
                                    style={{ width: "100%", padding: "14px", borderRadius: "var(--radius-lg)", justifyContent: "center" }}
                                >
                                    {loading ? <div className="spinner" style={{ borderTopColor: "white" }} /> : <><Sparkles size={16} /> TAI</>}
                                </button>
                            </div>

                            {/* Suggestions */}
                            {suggestions.length > 0 && (
                                <div style={{ marginTop: "24px" }}>
                                    <div style={{ fontSize: "0.75rem", color: "var(--text-tertiary)", textTransform: "uppercase", fontWeight: 700, marginBottom: "8px", letterSpacing: "0.05em" }}>Suggested Scenarios</div>
                                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                        {suggestions.slice(0, 4).map((s) => (
                                            <button key={s} className="nav-item" onClick={() => handleSubmit(s)} style={{ padding: "10px", textAlign: "left", fontSize: "0.8rem", borderRadius: "8px" }}>
                                                <Sparkles size={12} style={{ flexShrink: 0 }} /> {s}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
