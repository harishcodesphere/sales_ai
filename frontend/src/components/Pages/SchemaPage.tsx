/* ═══════════════════════════════════════════════════
   SchemaPage — Browse database schema with sidebar
   ═══════════════════════════════════════════════════ */

import { useState, useEffect } from "react";
import { Search, Database, ChevronRight } from "lucide-react";
import { fetchSchema, fetchTableDetail } from "../../api/client";
import PayloadViewer from "./PayloadViewer";
import type { SchemaResponse, TableDetailResponse, TableInfo } from "../../types";

export default function SchemaPage() {
    const [schema, setSchema] = useState<SchemaResponse | null>(null);
    const [selected, setSelected] = useState<string | null>(null);
    const [detail, setDetail] = useState<TableDetailResponse | null>(null);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [detailLoading, setDetailLoading] = useState(false);

    useEffect(() => {
        fetchSchema().then(setSchema).catch(() => { }).finally(() => setLoading(false));
    }, []);

    const handleSelect = async (tableName: string) => {
        setSelected(tableName);
        setDetailLoading(true);
        try {
            setDetail(await fetchTableDetail(tableName));
        } catch {
            setDetail(null);
        } finally {
            setDetailLoading(false);
        }
    };

    const filtered = (schema?.tables || []).filter((t: TableInfo) =>
        t.table_name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 16, height: "calc(100vh - var(--topbar-height) - 48px)" }}>
            {/* Sidebar */}
            <div className="card" style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}>
                <div style={{ padding: "12px", borderBottom: "1px solid var(--border)" }}>
                    <div style={{ position: "relative" }}>
                        <Search size={14} style={{
                            position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)",
                            color: "var(--text-muted)", pointerEvents: "none"
                        }} />
                        <input className="input" style={{ paddingLeft: 32, fontSize: "0.82rem" }}
                            placeholder="Search tables…" value={search} onChange={e => setSearch(e.target.value)} />
                    </div>
                </div>
                <div style={{ overflowY: "auto", flex: 1 }}>
                    {loading ? (
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 100, gap: 8 }}>
                            <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                            <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>Loading…</span>
                        </div>
                    ) : (
                        filtered.map((t: TableInfo) => (
                            <button
                                key={t.table_name}
                                className={`nav-item ${selected === t.table_name ? "active" : ""}`}
                                onClick={() => handleSelect(t.table_name)}
                                style={{ width: "100%", borderRadius: 0, borderLeft: "2px solid transparent" }}
                            >
                                <Database size={14} />
                                <span style={{ fontSize: "0.82rem", flex: 1, textAlign: "left", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                    {t.table_name}
                                </span>
                                <span style={{ fontSize: "0.68rem", color: "var(--text-muted)" }}>
                                    {t.row_count?.toLocaleString() || 0}
                                </span>
                            </button>
                        ))
                    )}
                </div>
                <div style={{ padding: "8px 12px", borderTop: "1px solid var(--border)", fontSize: "0.72rem", color: "var(--text-muted)" }}>
                    {filtered.length} / {schema?.table_count || 0} tables
                </div>
            </div>

            {/* Detail panel */}
            <div className="card" style={{ overflow: "auto" }}>
                {!selected ? (
                    <div className="empty-state" style={{ height: "100%" }}>
                        <Database size={48} />
                        <p>Select a table to view its schema</p>
                        <p style={{ fontSize: "0.78rem" }}>
                            {schema?.table_count || 0} tables in sap_sap schema
                        </p>
                    </div>
                ) : detailLoading ? (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", gap: 12 }}>
                        <div className="spinner" /> <span style={{ color: "var(--text-secondary)" }}>Loading table…</span>
                    </div>
                ) : detail ? (
                    <div style={{ padding: 20 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
                            <Database size={16} style={{ color: "var(--accent-green)" }} />
                            <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>sap_sap</span>
                            <ChevronRight size={12} style={{ color: "var(--text-muted)" }} />
                            <span style={{ fontFamily: "var(--font-code)", fontWeight: 700, color: "var(--text-primary)" }}>
                                {detail.table_name}
                            </span>
                            <span className="badge badge-green" style={{ marginLeft: 8 }}>
                                {detail.row_count?.toLocaleString()} rows
                            </span>
                        </div>

                        {/* Columns */}
                        <h3 className="section-heading" style={{ fontSize: "0.9rem", marginBottom: 10 }}>
                            Columns ({detail.columns.length})
                        </h3>
                        <div style={{ overflowX: "auto", marginBottom: 24 }}>
                            <table className="data-table">
                                <thead>
                                    <tr><th>Column</th><th>Type</th><th>Nullable</th><th>Default</th><th>PK</th></tr>
                                </thead>
                                <tbody>
                                    {detail.columns.map(col => (
                                        <tr key={col.column_name}>
                                            <td style={{ fontFamily: "var(--font-code)", fontWeight: col.is_primary_key ? 700 : 400 }}>
                                                {col.is_primary_key && <span style={{ color: "var(--accent-amber)", marginRight: 4 }}>🔑</span>}
                                                {col.column_name}
                                            </td>
                                            <td>
                                                <span className="badge badge-blue" style={{ fontFamily: "var(--font-code)", fontSize: "0.68rem" }}>
                                                    {col.data_type}
                                                </span>
                                            </td>
                                            <td style={{ color: col.is_nullable === "YES" ? "var(--text-muted)" : "var(--accent-red)", fontSize: "0.8rem" }}>
                                                {col.is_nullable}
                                            </td>
                                            <td style={{ fontFamily: "var(--font-code)", fontSize: "0.75rem", color: "var(--text-muted)" }}>
                                                {col.column_default || "—"}
                                            </td>
                                            <td>
                                                {col.is_primary_key && <span className="badge badge-amber">PK</span>}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Sample rows */}
                        {detail.sample_rows.length > 0 && (
                            <>
                                <h3 className="section-heading" style={{ fontSize: "0.9rem", marginBottom: 10 }}>
                                    Sample Rows
                                </h3>
                                <div style={{ overflowX: "auto" }}>
                                    <table className="data-table">
                                        <thead>
                                            <tr>{detail.sample_columns.map(c => <th key={c}>{c}</th>)}</tr>
                                        </thead>
                                        <tbody>
                                            {detail.sample_rows.slice(0, 5).map((row, i) => (
                                                <tr key={i}>
                                                    {detail.sample_columns.map(c => {
                                                        const isPayload = c === "PAYLOAD" || c === "payload";
                                                        return (
                                                            <td key={c} data-col={c} style={!isPayload ? { maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis" } : undefined}>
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
                ) : (
                    <div className="empty-state"><p>Failed to load table details</p></div>
                )}
            </div>
        </div>
    );
}
