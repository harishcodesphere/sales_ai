/* ═══════════════════════════════════════════════════
   SavedQueries — bookmark your favourite SQL queries
   with one-click re-run and live results preview
   ═══════════════════════════════════════════════════ */

import { useState } from "react";
import { Bookmark, Play, Copy, Trash2, Check, Clock, Search } from "lucide-react";
import { executeSQL } from "../../api/client";
import type { SQLExecuteResponse } from "../../types";

interface SavedQuery {
    id: number;
    name: string;
    sql: string;
    desc: string;
    tag: string;
    saved: string;
    runs: number;
}

const SAVED: SavedQuery[] = [
    { id: 1, name: "Total Sales Orders", sql: 'SELECT COUNT(*) AS total_orders\nFROM sap_sap."VBAK";', desc: "Count of all sales orders in VBAK table.", tag: "Orders", saved: "2024-12-01", runs: 42 },
    { id: 2, name: "Top 10 Customers", sql: 'SELECT KUNNR, SUM(NETWR) AS total_value\nFROM sap_sap."VBAK"\nGROUP BY KUNNR\nORDER BY total_value DESC\nLIMIT 10;', desc: "Top customers ranked by net order value.", tag: "Customers", saved: "2024-12-03", runs: 31 },
    { id: 3, name: "Materials by Type", sql: 'SELECT MTART, COUNT(*) AS count\nFROM sap_sap."MARA"\nGROUP BY MTART\nORDER BY count DESC;', desc: "Material counts broken down by type.", tag: "Materials", saved: "2024-12-04", runs: 18 },
    { id: 4, name: "Vendor List", sql: 'SELECT LIFNR, NAME1, ORT01, LAND1\nFROM sap_sap."LFA1"\nLIMIT 20;', desc: "First 20 vendors with name and location.", tag: "Vendors", saved: "2024-12-07", runs: 14 },
    { id: 5, name: "Order Status Count", sql: 'SELECT GBSTA, COUNT(*) AS count\nFROM sap_sap."VBUP"\nGROUP BY GBSTA\nORDER BY count DESC;', desc: "Count of orders grouped by overall status.", tag: "Orders", saved: "2024-12-09", runs: 9 },
    { id: 6, name: "Schema Table Sizes", sql: `SELECT table_name,\n  pg_size_pretty(pg_total_relation_size('"sap_sap"."' || table_name || '"')) AS size\nFROM information_schema.tables\nWHERE table_schema = 'sap_sap'\nORDER BY pg_total_relation_size('"sap_sap"."' || table_name || '"') DESC;`, desc: "All sap_sap tables ordered by disk size.", tag: "System", saved: "2024-12-10", runs: 5 },
];

const TAGS = ["All", ...Array.from(new Set(SAVED.map(q => q.tag)))];

export default function SavedQueries() {
    const [queries, setQueries] = useState<SavedQuery[]>(SAVED);
    const [tag, setTag] = useState("All");
    const [search, setSearch] = useState("");
    const [running, setRunning] = useState<number | null>(null);
    const [results, setResults] = useState<Record<number, SQLExecuteResponse>>({});
    const [copied, setCopied] = useState<number | null>(null);
    const [expanded, setExpanded] = useState<number | null>(null);

    const filtered = queries.filter(q =>
        (tag === "All" || q.tag === tag) && q.name.toLowerCase().includes(search.toLowerCase())
    );

    const runQuery = async (q: SavedQuery) => {
        setRunning(q.id);
        setExpanded(q.id);
        try {
            const res = await executeSQL(q.sql);
            setResults(prev => ({ ...prev, [q.id]: res }));
            setQueries(prev => prev.map(x => x.id === q.id ? { ...x, runs: x.runs + 1 } : x));
        } catch { /* ignore */ }
        finally { setRunning(null); }
    };

    const copySQL = (q: SavedQuery) => {
        navigator.clipboard.writeText(q.sql).catch(() => { });
        setCopied(q.id);
        setTimeout(() => setCopied(null), 1800);
    };

    const deleteQuery = (id: number) =>
        setQueries(prev => prev.filter(q => q.id !== id));

    const TAG_COLOR: Record<string, string> = {
        Orders: "var(--accent-emerald)", Customers: "var(--accent-cyan)",
        Materials: "var(--accent-amber)", Vendors: "var(--accent-violet)",
        System: "var(--text-secondary)",
    };

    return (
        <div>
            {/* Stats */}
            <div style={{ display: "flex", gap: 14, marginBottom: 20 }}>
                {[
                    { label: "Saved Queries", value: queries.length },
                    { label: "Total Runs", value: queries.reduce((acc, q) => acc + q.runs, 0) },
                    { label: "Tags", value: TAGS.length - 1 },
                ].map(s => (
                    <div key={s.label} className="card-p" style={{ flex: 1, minWidth: 120 }}>
                        <div style={{ fontSize: "0.68rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>{s.label}</div>
                        <div style={{ fontFamily: "var(--font-heading)", fontSize: "2rem", fontWeight: 800, color: "var(--accent-emerald)" }}>{s.value}</div>
                    </div>
                ))}
                <div style={{ flex: 3 }} />
            </div>

            {/* Filters */}
            <div style={{ display: "flex", gap: 10, marginBottom: 18, alignItems: "center", flexWrap: "wrap" }}>
                <div style={{ position: "relative", flex: 1, minWidth: 220 }}>
                    <Search size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", pointerEvents: "none" }} />
                    <input className="input" style={{ paddingLeft: 32 }} placeholder="Search queries…" value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <div style={{ display: "flex", gap: 2, background: "var(--bg-tertiary)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", padding: 3 }}>
                    {TAGS.map(t => (
                        <button key={t} className={`tab-item ${tag === t ? "active" : ""}`}
                            onClick={() => setTag(t)} style={{ fontSize: "0.73rem", padding: "5px 11px" }}>
                            {t}
                        </button>
                    ))}
                </div>
            </div>

            {/* Query cards */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {filtered.length === 0 && (
                    <div className="empty-state"><Bookmark size={40} /><p>No saved queries found</p></div>
                )}
                {filtered.map(q => (
                    <div key={q.id} className="card" style={{ overflow: "hidden" }}>
                        {/* Header */}
                        <div
                            style={{
                                display: "flex", alignItems: "center", gap: 12, padding: "14px 18px", cursor: "pointer",
                                borderLeft: `3px solid ${TAG_COLOR[q.tag] || "var(--border)"}`
                            }}
                            onClick={() => setExpanded(expanded === q.id ? null : q.id)}
                        >
                            <Bookmark size={15} style={{ color: TAG_COLOR[q.tag], flexShrink: 0 }} />
                            <div style={{ flex: 1 }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3, flexWrap: "wrap" }}>
                                    <span style={{ fontWeight: 700, fontSize: "0.9rem" }}>{q.name}</span>
                                    <span className="badge badge-gray" style={{ fontSize: "0.62rem", color: TAG_COLOR[q.tag] }}>{q.tag}</span>
                                    <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 3 }}>
                                        <Play size={9} fill="currentColor" /> {q.runs} runs
                                    </span>
                                    <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 3, marginLeft: "auto" }}>
                                        <Clock size={9} /> {q.saved}
                                    </span>
                                </div>
                                <p style={{ fontSize: "0.78rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>{q.desc}</p>
                            </div>

                            {/* Actions */}
                            <div style={{ display: "flex", gap: 4, flexShrink: 0 }} onClick={e => e.stopPropagation()}>
                                <button className="btn-ghost" title="Copy SQL" onClick={() => copySQL(q)} style={{ padding: "6px 9px" }}>
                                    {copied === q.id ? <Check size={13} style={{ color: "var(--accent-emerald)" }} /> : <Copy size={13} />}
                                </button>
                                <button className="btn-primary" style={{ padding: "6px 14px", fontSize: "0.78rem" }}
                                    onClick={() => runQuery(q)} disabled={running === q.id}>
                                    {running === q.id
                                        ? <span className="spinner" style={{ width: 13, height: 13, borderWidth: 2 }} />
                                        : <Play size={12} fill="currentColor" />}
                                    {running === q.id ? "Running…" : "Run"}
                                </button>
                                <button className="btn-ghost" title="Delete" onClick={() => deleteQuery(q.id)}
                                    style={{ padding: "6px 9px", color: "var(--accent-rose)" }}>
                                    <Trash2 size={13} />
                                </button>
                            </div>
                        </div>

                        {/* Expanded: SQL + results */}
                        {expanded === q.id && (
                            <div style={{ borderTop: "1px solid var(--border)" }} className="animate-fade-in">
                                {/* SQL */}
                                <pre className="sql-block" style={{
                                    margin: "0", borderRadius: 0, borderLeft: "none", borderRight: "none",
                                    borderTop: "none", padding: "14px 18px"
                                }}>
                                    {q.sql}
                                </pre>

                                {/* Results */}
                                {results[q.id] && (
                                    <div style={{ padding: "12px 18px" }}>
                                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                                            <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--accent-emerald)" }}>
                                                {results[q.id].row_count} rows
                                            </span>
                                            <span className="badge badge-green">{results[q.id].execution_ms.toFixed(0)}ms</span>
                                        </div>
                                        <div style={{ overflowX: "auto", maxHeight: 220 }}>
                                            <table className="data-table" style={{ fontSize: "0.76rem" }}>
                                                <thead>
                                                    <tr>{results[q.id].columns.map(c => <th key={c}>{c}</th>)}</tr>
                                                </thead>
                                                <tbody>
                                                    {results[q.id].rows.slice(0, 10).map((row, i) => (
                                                        <tr key={i}>
                                                            {results[q.id].columns.map(c => (
                                                                <td key={c}>{String(row[c] ?? "—")}</td>
                                                            ))}
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
