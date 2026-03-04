/* ═══════════════════════════════════════════════════
   SchemaExplorerPage — tree view + table detail
   ═══════════════════════════════════════════════════ */

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Search,
    ChevronRight,
    ChevronDown,
    Package,
    Table as TableIcon,
    Key,
    Circle,
    Eye,
} from "lucide-react";
import { useSchema } from "../../hooks/useSchema";
import PayloadViewer from "./PayloadViewer";
import type { TableInfo, TableDetailResponse } from "../../types";

// Group tables by SAP module prefix heuristic
const MODULE_MAP: Record<string, string> = {
    VB: "Sales & Distribution (SD)",
    KN: "Customer Management",
    MA: "Materials Management (MM)",
    MK: "Materials Management (MM)",
    BK: "Finance & Accounting (FI)",
    BS: "Finance & Accounting (FI)",
    EK: "Purchasing (MM)",
    LF: "Vendor Management",
    PA: "Human Resources (HR)",
    HR: "Human Resources (HR)",
    CO: "Controlling (CO)",
    AF: "Production (PP)",
};

function getModule(name: string): string {
    const prefix = name.slice(0, 2).toUpperCase();
    return MODULE_MAP[prefix] || "Other Tables";
}

function rowBadgeColor(count: number): string {
    if (count > 100_000) return "var(--success)";
    if (count > 10_000) return "var(--warning)";
    return "var(--text-tertiary)";
}

export default function SchemaExplorerPage() {
    const { schema, loading, getTableDetail } = useSchema();
    const [search, setSearch] = useState("");
    const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
    const [selectedTable, setSelectedTable] = useState<string | null>(null);
    const [detail, setDetail] = useState<TableDetailResponse | null>(null);
    const [detailLoading, setDetailLoading] = useState(false);

    // Group tables by module
    const grouped = useMemo(() => {
        if (!schema) return {};
        const filtered = schema.tables.filter((t) =>
            t.table_name.toLowerCase().includes(search.toLowerCase())
        );
        const groups: Record<string, TableInfo[]> = {};
        for (const t of filtered) {
            const mod = getModule(t.table_name);
            (groups[mod] ??= []).push(t);
        }
        return groups;
    }, [schema, search]);

    const toggleModule = (mod: string) => {
        setExpandedModules((prev) => {
            const next = new Set(prev);
            if (next.has(mod)) next.delete(mod);
            else next.add(mod);
            return next;
        });
    };

    const handleSelectTable = async (name: string) => {
        setSelectedTable(name);
        setDetailLoading(true);
        const d = await getTableDetail(name);
        setDetail(d);
        setDetailLoading(false);
    };

    // Auto-expand first module
    useEffect(() => {
        const mods = Object.keys(grouped);
        if (mods.length > 0 && expandedModules.size === 0) {
            setExpandedModules(new Set([mods[0]]));
        }
    }, [grouped]);

    if (loading) {
        return (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh", gap: "12px" }}>
                <div className="spinner spinner-lg" />
                <span style={{ color: "var(--text-secondary)" }}>Loading schema…</span>
            </div>
        );
    }

    return (
        <div style={{ display: "grid", gridTemplateColumns: "360px 1fr", gap: "16px", height: "calc(100vh - var(--topbar-height) - 48px)" }}>
            {/* Left — Tree View */}
            <div className="glass-card-static" style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}>
                {/* Search */}
                <div style={{ padding: "16px 16px 12px" }}>
                    <div style={{ position: "relative" }}>
                        <Search
                            size={14}
                            style={{
                                position: "absolute",
                                left: "12px",
                                top: "50%",
                                transform: "translateY(-50%)",
                                color: "var(--text-tertiary)",
                            }}
                        />
                        <input
                            className="glass-input"
                            placeholder="Search tables…"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={{ paddingLeft: "34px", fontSize: "0.85rem" }}
                        />
                    </div>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-tertiary)", marginTop: "8px" }}>
                        <Package size={10} style={{ display: "inline", marginRight: "4px" }} />
                        {schema?.table_count ?? 0} tables in sap_sap
                    </div>
                </div>

                {/* Tree */}
                <div style={{ flex: 1, overflowY: "auto", padding: "0 8px 16px" }}>
                    {Object.entries(grouped).map(([mod, tables]) => (
                        <div key={mod} style={{ marginBottom: "4px" }}>
                            <button
                                onClick={() => toggleModule(mod)}
                                style={{
                                    width: "100%",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    padding: "8px 10px",
                                    background: "none",
                                    border: "none",
                                    cursor: "pointer",
                                    color: "var(--text-secondary)",
                                    fontSize: "0.8rem",
                                    fontWeight: 600,
                                    fontFamily: "var(--font-body)",
                                    borderRadius: "var(--radius-sm)",
                                }}
                            >
                                {expandedModules.has(mod) ? (
                                    <ChevronDown size={14} />
                                ) : (
                                    <ChevronRight size={14} />
                                )}
                                <Package size={14} style={{ color: "var(--accent-primary)" }} />
                                <span style={{ flex: 1, textAlign: "left" }}>{mod}</span>
                                <span
                                    style={{
                                        fontSize: "0.7rem",
                                        color: "var(--text-tertiary)",
                                        background: "var(--bg-card)",
                                        padding: "1px 8px",
                                        borderRadius: "999px",
                                    }}
                                >
                                    {tables.length}
                                </span>
                            </button>

                            <AnimatePresence>
                                {expandedModules.has(mod) && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.2 }}
                                        style={{ overflow: "hidden" }}
                                    >
                                        {tables.map((t) => (
                                            <button
                                                key={t.table_name}
                                                onClick={() => handleSelectTable(t.table_name)}
                                                style={{
                                                    width: "100%",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "8px",
                                                    padding: "7px 10px 7px 32px",
                                                    background:
                                                        selectedTable === t.table_name
                                                            ? "rgba(99,102,241,0.1)"
                                                            : "none",
                                                    border: "none",
                                                    cursor: "pointer",
                                                    color:
                                                        selectedTable === t.table_name
                                                            ? "var(--accent-primary)"
                                                            : "var(--text-secondary)",
                                                    fontSize: "0.8rem",
                                                    fontFamily: "var(--font-code)",
                                                    borderRadius: "var(--radius-sm)",
                                                    transition: "all 0.15s",
                                                }}
                                            >
                                                <TableIcon size={12} />
                                                <span style={{ flex: 1, textAlign: "left" }}>
                                                    {t.table_name}
                                                </span>
                                                <span
                                                    style={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: "4px",
                                                        fontSize: "0.68rem",
                                                        color: "var(--text-tertiary)",
                                                    }}
                                                >
                                                    <Circle
                                                        size={5}
                                                        fill={rowBadgeColor(t.row_count)}
                                                        color={rowBadgeColor(t.row_count)}
                                                    />
                                                    {t.row_count >= 1000
                                                        ? `${(t.row_count / 1000).toFixed(1)}K`
                                                        : t.row_count}
                                                </span>
                                            </button>
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ))}
                </div>
            </div>

            {/* Right — Table Detail */}
            <div className="glass-card-static" style={{ overflow: "auto", padding: "24px" }}>
                {!selectedTable && (
                    <div
                        style={{
                            height: "100%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexDirection: "column",
                            color: "var(--text-tertiary)",
                            gap: "12px",
                        }}
                    >
                        <Eye size={40} style={{ opacity: 0.3 }} />
                        <span style={{ fontSize: "0.9rem" }}>Select a table to view details</span>
                    </div>
                )}

                {detailLoading && (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", gap: "12px" }}>
                        <div className="spinner spinner-lg" />
                    </div>
                )}

                {detail && !detailLoading && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        {/* Header */}
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "12px",
                                marginBottom: "20px",
                            }}
                        >
                            <div
                                style={{
                                    padding: "8px 10px",
                                    borderRadius: "var(--radius-md)",
                                    background: "rgba(99,102,241,0.1)",
                                    color: "var(--accent-primary)",
                                    fontFamily: "var(--font-code)",
                                    fontWeight: 600,
                                    fontSize: "1rem",
                                }}
                            >
                                {detail.table_name}
                            </div>
                            <span className="badge badge-success">
                                {detail.row_count.toLocaleString()} rows
                            </span>
                        </div>

                        {/* Columns */}
                        <h3 className="section-heading" style={{ fontSize: "0.95rem" }}>
                            Columns ({detail.columns.length})
                        </h3>
                        <div style={{ overflowX: "auto", marginBottom: "24px", marginTop: "12px" }}>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th></th>
                                        <th>Column</th>
                                        <th>Type</th>
                                        <th>Key</th>
                                        <th>Nullable</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {detail.columns.map((col) => (
                                        <tr key={col.column_name}>
                                            <td>
                                                <Circle
                                                    size={6}
                                                    fill={col.is_primary_key ? "var(--accent-primary)" : "var(--text-tertiary)"}
                                                    color={col.is_primary_key ? "var(--accent-primary)" : "var(--text-tertiary)"}
                                                />
                                            </td>
                                            <td style={{ fontFamily: "var(--font-code)", fontWeight: 500 }}>
                                                {col.column_name}
                                            </td>
                                            <td style={{ color: "var(--text-secondary)" }}>
                                                {col.data_type.toUpperCase()}
                                                {col.character_maximum_length
                                                    ? `(${col.character_maximum_length})`
                                                    : col.numeric_precision
                                                        ? `(${col.numeric_precision})`
                                                        : ""}
                                            </td>
                                            <td>
                                                {col.is_primary_key ? (
                                                    <span style={{ color: "var(--accent-primary)", display: "flex", alignItems: "center", gap: "4px" }}>
                                                        <Key size={10} /> PK
                                                    </span>
                                                ) : (
                                                    ""
                                                )}
                                            </td>
                                            <td style={{ color: col.is_nullable === "YES" ? "var(--text-tertiary)" : "var(--text-secondary)" }}>
                                                {col.is_nullable}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Sample Data */}
                        {detail.sample_rows.length > 0 && (
                            <>
                                <h3 className="section-heading" style={{ fontSize: "0.95rem" }}>
                                    Sample Data (10 rows)
                                </h3>
                                <div style={{ overflowX: "auto", marginTop: "12px" }}>
                                    <table className="data-table">
                                        <thead>
                                            <tr>
                                                {detail.sample_columns.map((c) => (
                                                    <th key={c}>{c}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {detail.sample_rows.map((row, i) => (
                                                <tr key={i}>
                                                    {detail.sample_columns.map((c) => {
                                                        const isPayload = c === "PAYLOAD" || c === "payload";
                                                        return (
                                                            <td key={c} data-col={c}>
                                                                {isPayload ? <PayloadViewer data={row[c]} /> : String(row[c] ?? "")}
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
                    </motion.div>
                )}
            </div>
        </div>
    );
}
