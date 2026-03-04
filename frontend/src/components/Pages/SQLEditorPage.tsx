/* ═══════════════════════════════════════════════════
   SQLEditorPage — Monaco-like SQL editor with results
   ═══════════════════════════════════════════════════ */

import { useState, useRef, useEffect } from "react";
import { Play, Save, Clock, CheckCircle, X, ChevronDown, ChevronUp } from "lucide-react";
import {
    BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { executeSQL } from "../../api/client";
import PayloadViewer from "./PayloadViewer";
import type { SQLExecuteResponse } from "../../types";

const SAVED_QUERIES = [
    { name: "Total Sales Orders", sql: 'SELECT COUNT(*) AS total_orders FROM sap_sap."VBAK" LIMIT 1;' },
    { name: "Top 10 Customers", sql: 'SELECT KUNNR, NETWR FROM sap_sap."VBAK" ORDER BY NETWR DESC LIMIT 10;' },
    { name: "Materials by Type", sql: 'SELECT MTART, COUNT(*) AS cnt FROM sap_sap."MARA" GROUP BY MTART ORDER BY cnt DESC LIMIT 15;' },
    { name: "Vendor List", sql: 'SELECT LIFNR, NAME1, ORT01, LAND1 FROM sap_sap."LFA1" LIMIT 20;' },
    { name: "Schema Tables Overview", sql: `SELECT table_name, pg_size_pretty(pg_total_relation_size('"sap_sap"."' || table_name || '"')) AS size FROM information_schema.tables WHERE table_schema = 'sap_sap' ORDER BY pg_total_relation_size('"sap_sap"."' || table_name || '"') DESC LIMIT 20;` },
];

const PIE_COLORS = ["#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#ec4899", "#84cc16", "#f97316", "#d946ef"];

const TT_STYLE = {
    background: "var(--bg-secondary)",
    border: "1px solid var(--border-active)",
    borderRadius: 8,
    fontSize: "0.78rem",
    boxShadow: "0 4px 16px rgba(0,0,0,0.5)",
};

function autoViz(cols: string[]): "bar" | "line" | "pie" | "table" {
    const low = cols.map(c => c.toLowerCase());
    if (low.some(c => c.includes("date") || c.includes("month") || c.includes("year"))) return "line";
    if (cols.length === 2) return "bar";
    return "table";
}

export default function SQLEditorPage() {
    const [sql, setSql] = useState(SAVED_QUERIES[0].sql);
    const [result, setResult] = useState<SQLExecuteResponse | null>(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [history, setHistory] = useState<{ sql: string; ms: number; rows: number; time: string }[]>([]);
    const [showHistory, setShowHistory] = useState(false);
    const [vizType, setVizType] = useState<"bar" | "line" | "pie" | "table">("table");
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Sync textarea height
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 280) + "px";
        }
    }, [sql]);

    const run = async () => {
        if (!sql.trim() || loading) return;
        setLoading(true);
        setError("");
        try {
            const res = await executeSQL(sql.trim());
            setResult(res);
            const guessed = autoViz(res.columns);
            setVizType(res.suggested_viz as any || guessed);
            setHistory(prev => [{
                sql: sql.trim().slice(0, 80),
                ms: res.execution_ms,
                rows: res.row_count,
                time: new Date().toLocaleTimeString(),
            }, ...prev.slice(0, 19)]);
        } catch (e: unknown) {
            const msg = (e as { response?: { data?: { detail?: string } } }).response?.data?.detail || "Query failed";
            setError(msg);
            setResult(null);
        } finally {
            setLoading(false);
        }
    };

    const keyDown = (e: React.KeyboardEvent) => {
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            e.preventDefault();
            run();
        }
    };

    const numericCols = result?.columns.filter(c => {
        const vals = result.rows.map(r => r[c]);
        return vals.some(v => typeof v === "number" || (!isNaN(Number(v)) && v !== null && v !== ""));
    }) || [];

    const chartData = result?.rows.map(r => {
        const obj: Record<string, unknown> = {};
        result.columns.forEach(c => { obj[c] = typeof r[c] === "number" ? r[c] : Number(r[c]) || r[c]; });
        return obj;
    }) || [];

    const xKey = result?.columns[0] || "";
    const yKey = numericCols[0] || result?.columns[1] || "";

    return (
        <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - var(--topbar-height) - 48px)", gap: 14 }}>
            {/* Editor + saved queries */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 220px", gap: 14, flexShrink: 0 }}>
                {/* Editor */}
                <div className="card" style={{ overflow: "hidden" }}>
                    <div style={{ padding: "10px 14px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontFamily: "var(--font-code)", fontSize: "0.75rem", color: "var(--accent-green)", fontWeight: 600 }}>SQL</span>
                        <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Ctrl+Enter to run</span>
                        <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
                            <button className="btn-ghost" style={{ fontSize: "0.75rem" }} onClick={() => setSql("")}>
                                <X size={12} /> Clear
                            </button>
                            <button
                                className="btn-primary"
                                onClick={run}
                                disabled={loading}
                                style={{ padding: "6px 16px", fontSize: "0.82rem" }}
                            >
                                {loading ? <div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> : <Play size={14} />}
                                {loading ? "Running…" : "Run Query"}
                            </button>
                        </div>
                    </div>
                    <textarea
                        ref={textareaRef}
                        value={sql}
                        onChange={e => setSql(e.target.value)}
                        onKeyDown={keyDown}
                        style={{
                            width: "100%",
                            minHeight: 120,
                            fontFamily: "var(--font-code)",
                            fontSize: "0.85rem",
                            lineHeight: 1.7,
                            color: "#e0e0e0",
                            background: "#050505",
                            border: "none",
                            padding: "14px 16px",
                            outline: "none",
                            resize: "vertical",
                            display: "block",
                        }}
                        spellCheck={false}
                    />
                </div>

                {/* Saved queries */}
                <div className="card" style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}>
                    <div style={{ padding: "10px 14px", borderBottom: "1px solid var(--border)", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-secondary)" }}>
                        SAVED QUERIES
                    </div>
                    <div style={{ overflowY: "auto", flex: 1 }}>
                        {SAVED_QUERIES.map(q => (
                            <button
                                key={q.name}
                                className="nav-item"
                                onClick={() => setSql(q.sql)}
                                style={{ width: "100%", borderRadius: 0, padding: "10px 14px", fontSize: "0.8rem" }}
                            >
                                <Save size={13} />
                                {q.name}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Error */}
            {error && (
                <div style={{
                    padding: "12px 16px", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)",
                    borderRadius: "var(--radius-md)", color: "var(--accent-red)", fontSize: "0.83rem", display: "flex", gap: 8, flexShrink: 0
                }}>
                    <X size={14} style={{ flexShrink: 0, marginTop: 2 }} />
                    <code style={{ fontFamily: "var(--font-code)" }}>{error}</code>
                </div>
            )}

            {/* Results */}
            {result && (
                <div className="card" style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                    {/* Result header */}
                    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderBottom: "1px solid var(--border)", flexShrink: 0, flexWrap: "wrap" }}>
                        <CheckCircle size={14} style={{ color: "var(--accent-green)" }} />
                        <span style={{ fontWeight: 600, fontSize: "0.85rem" }}>
                            {result.row_count.toLocaleString()} rows
                        </span>
                        <span className="badge badge-green">
                            <Clock size={10} /> {result.execution_ms.toFixed(0)}ms
                        </span>
                        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
                            {/* Viz buttons */}
                            {["table", "bar", "line", "pie"].map(v => (
                                <button
                                    key={v}
                                    className={`tab-item ${vizType === v ? "active" : ""}`}
                                    onClick={() => setVizType(v as any)}
                                    style={{ fontSize: "0.72rem", padding: "4px 10px", margin: 0 }}
                                >
                                    {v.charAt(0).toUpperCase() + v.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Content */}
                    <div style={{ flex: 1, overflow: "auto", padding: 14 }}>
                        {vizType === "table" ? (
                            <table className="data-table" style={{ fontSize: "0.78rem" }}>
                                <thead>
                                    <tr>{result.columns.map(c => <th key={c}>{c}</th>)}</tr>
                                </thead>
                                <tbody>
                                    {result.rows.slice(0, 500).map((row, i) => (
                                        <tr key={i}>
                                            {result.columns.map(c => {
                                                const isPayload = c === "PAYLOAD" || c === "payload";
                                                return (
                                                    <td key={c} data-col={c}>
                                                        {isPayload ? <PayloadViewer data={row[c]} /> : String(row[c] ?? "—")}
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : vizType === "bar" ? (
                            <ResponsiveContainer width="100%" height={320}>
                                <BarChart data={chartData.slice(0, 30)}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                                    <XAxis dataKey={xKey} tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
                                    <Tooltip contentStyle={TT_STYLE} />
                                    <Bar dataKey={yKey} fill="#22c55e" radius={[4, 4, 0, 0]} maxBarSize={40} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : vizType === "line" ? (
                            <ResponsiveContainer width="100%" height={320}>
                                <LineChart data={chartData.slice(0, 50)}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                                    <XAxis dataKey={xKey} tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
                                    <Tooltip contentStyle={TT_STYLE} />
                                    <Line dataKey={yKey} stroke="#22c55e" strokeWidth={2} dot={false} />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <ResponsiveContainer width="100%" height={360}>
                                <PieChart>
                                    <Pie data={chartData.slice(0, 10)} dataKey={yKey} nameKey={xKey} innerRadius={80} outerRadius={150} paddingAngle={3}>
                                        {chartData.slice(0, 10).map((_, i) => (
                                            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={TT_STYLE} />
                                </PieChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>
            )}

            {/* Query history */}
            {history.length > 0 && (
                <div className="card" style={{ flexShrink: 0, overflow: "hidden" }}>
                    <button
                        style={{
                            width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "10px 14px",
                            background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)", fontSize: "0.8rem", fontFamily: "var(--font-body)"
                        }}
                        onClick={() => setShowHistory(!showHistory)}
                    >
                        <Clock size={13} /> Query History ({history.length})
                        {showHistory ? <ChevronUp size={13} style={{ marginLeft: "auto" }} /> : <ChevronDown size={13} style={{ marginLeft: "auto" }} />}
                    </button>
                    {showHistory && (
                        <div style={{ borderTop: "1px solid var(--border)", maxHeight: 160, overflowY: "auto" }}>
                            {history.map((h, i) => (
                                <button
                                    key={i}
                                    className="nav-item"
                                    onClick={() => setSql(h.sql)}
                                    style={{ width: "100%", borderRadius: 0, padding: "8px 14px", fontSize: "0.78rem" }}
                                >
                                    <Clock size={11} style={{ flexShrink: 0 }} />
                                    <span style={{ flex: 1, textAlign: "left", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                        {h.sql}
                                    </span>
                                    <span style={{ fontSize: "0.68rem", color: "var(--text-muted)", flexShrink: 0 }}>
                                        {h.rows}r • {h.ms.toFixed(0)}ms
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
