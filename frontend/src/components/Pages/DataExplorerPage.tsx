/* ═══════════════════════════════════════════════════
   DataExplorerPage — browse tables with preview
   ═══════════════════════════════════════════════════ */

import { useState, useEffect } from "react";
import { Search, Database, RefreshCw, Table } from "lucide-react";
import { fetchSchema, fetchTableSample } from "../../api/client";
import type { TableInfo } from "../../types";
import PayloadViewer from "./PayloadViewer";

export default function DataExplorerPage() {
    const [tables, setTables] = useState<TableInfo[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selected, setSelected] = useState<string | null>(null);
    const [sample, setSample] = useState<{ columns: string[]; rows: Record<string, unknown>[] } | null>(null);
    const [sampleLoading, setSampleLoading] = useState(false);

    const load = async () => {
        setLoading(true);
        try {
            const s = await fetchSchema();
            setTables(s.tables);
        } catch { setTables([]); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, []);

    const handleSelect = async (name: string) => {
        setSelected(name);
        setSampleLoading(true);
        try {
            const res = await fetchTableSample(name);
            setSample({ columns: res.columns, rows: res.rows });
        } catch { setSample(null); }
        finally { setSampleLoading(false); }
    };

    const filtered = tables.filter(t =>
        t.table_name.toLowerCase().includes(search.toLowerCase())
    );

    const total = tables.reduce((acc, t) => acc + (t.row_count || 0), 0);

    return (
        <div>
            {/* Stats row */}
            <div style={{ display: "flex", gap: 14, marginBottom: 20 }}>
                {[
                    { label: "Total Tables", value: tables.length },
                    { label: "Total Records", value: total.toLocaleString() },
                    { label: "Schema", value: "sap_sap" },
                ].map(s => (
                    <div key={s.label} className="card-p" style={{ flex: 1 }}>
                        <div style={{ fontSize: "0.68rem", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", marginBottom: 4 }}>{s.label}</div>
                        <div style={{ fontFamily: "var(--font-heading)", fontSize: "1.6rem", fontWeight: 800 }}>{s.value}</div>
                    </div>
                ))}
            </div>

            {/* Search + refresh */}
            <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
                <div style={{ position: "relative", flex: 1 }}>
                    <Search size={14} style={{
                        position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)",
                        color: "var(--text-muted)", pointerEvents: "none"
                    }} />
                    <input className="input" style={{ paddingLeft: 32 }} placeholder="Search tables…"
                        value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <button className="btn-ghost" onClick={load}><RefreshCw size={14} /></button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 16, alignItems: "start" }}>
                {/* Table list */}
                <div className="card" style={{ overflow: "hidden" }}>
                    <div style={{
                        padding: "10px 14px", borderBottom: "1px solid var(--border)", fontSize: "0.75rem",
                        color: "var(--text-secondary)", fontWeight: 600
                    }}>
                        {filtered.length} TABLES
                    </div>
                    <div style={{ maxHeight: 500, overflowY: "auto" }}>
                        {loading ? (
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 100, gap: 8 }}>
                                <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                            </div>
                        ) : filtered.map(t => (
                            <button
                                key={t.table_name}
                                className={`nav-item ${selected === t.table_name ? "active" : ""}`}
                                onClick={() => handleSelect(t.table_name)}
                                style={{ width: "100%", borderRadius: 0 }}
                            >
                                <Database size={14} />
                                <span style={{ fontSize: "0.82rem", flex: 1, textAlign: "left", overflow: "hidden", textOverflow: "ellipsis" }}>
                                    {t.table_name}
                                </span>
                                <span style={{ fontSize: "0.68rem", color: "var(--text-muted)", flexShrink: 0 }}>
                                    {(t.row_count || 0).toLocaleString()}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Sample preview */}
                <div className="card" style={{ overflow: "hidden" }}>
                    {!selected ? (
                        <div className="empty-state" style={{ padding: "60px 20px" }}>
                            <Table size={40} />
                            <p>Select a table to preview its data</p>
                        </div>
                    ) : sampleLoading ? (
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 200, gap: 12 }}>
                            <div className="spinner" /> <span style={{ color: "var(--text-secondary)" }}>Loading preview…</span>
                        </div>
                    ) : !sample ? (
                        <div className="empty-state"><p>No data found for {selected}</p></div>
                    ) : (
                        <>
                            <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 8 }}>
                                <span style={{ fontFamily: "var(--font-code)", fontWeight: 700, fontSize: "0.9rem" }}>{selected}</span>
                                <span className="badge badge-green">{sample.rows.length} rows shown</span>
                            </div>
                            <div style={{ overflowX: "auto", maxHeight: 400 }}>
                                <table className="data-table" style={{ fontSize: "0.76rem" }}>
                                    <thead>
                                        <tr>{sample.columns.map(c => <th key={c}>{c}</th>)}</tr>
                                    </thead>
                                    <tbody>
                                        {sample.rows.map((row, i) => (
                                            <tr key={i}>
                                                {sample.columns.map(c => {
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
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
