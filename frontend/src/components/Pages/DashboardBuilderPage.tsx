/* ═══════════════════════════════════════════════════
   DashboardBuilderPage — pinnable widget grid
   ═══════════════════════════════════════════════════ */

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Plus,
    X,
    RefreshCw,
    GripVertical,
    BarChart3,
    PieChart,
    TrendingUp,
    Hash,
    Table as TableIcon,
    Sparkles,
    BrainCircuit,
} from "lucide-react";

import PayloadViewer from "./PayloadViewer";
import DynamicChart from "../Charts/DynamicChart";
import { executeSQL, sendChatMessage } from "../../api/client";
import type { DashboardWidget } from "../../types";

const WIDGET_TYPES = [
    { id: "metric", label: "Metric", icon: <Hash size={16} /> },
    { id: "bar", label: "Bar Chart", icon: <BarChart3 size={16} /> },
    { id: "pie", label: "Pie Chart", icon: <PieChart size={16} /> },
    { id: "line", label: "Line Chart", icon: <TrendingUp size={16} /> },
    { id: "table", label: "Table", icon: <TableIcon size={16} /> },
];

const PRESET_WIDGETS: Omit<DashboardWidget, "id">[] = [
    {
        title: "Total Sales Orders",
        type: "metric",
        sql: "SELECT COUNT(*) AS value FROM sap_sap.sap_data WHERE entity_name = 'A_SalesOrder'",
    },
    {
        title: "Top Entity Types",
        type: "bar",
        sql: "SELECT entity_name, COUNT(*) AS count FROM sap_sap.sap_data GROUP BY entity_name ORDER BY count DESC LIMIT 8",
    },
    {
        title: "Data Distribution",
        type: "pie",
        sql: "SELECT service_name, COUNT(*) AS count FROM sap_sap.sap_data GROUP BY service_name ORDER BY count DESC LIMIT 5",
    },
    {
        title: "Recent Orders",
        type: "table",
        sql: "SELECT payload::json->>'SalesOrder' as order_id, payload::json->>'TotalNetAmount' as amount, payload::json->>'TransactionCurrency' as currency FROM sap_sap.sap_data WHERE entity_name = 'A_SalesOrder' LIMIT 10",
    },
];

export default function DashboardBuilderPage() {
    const [widgets, setWidgets] = useState<DashboardWidget[]>([]);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newTitle, setNewTitle] = useState("");
    const [newType, setNewType] = useState("bar");
    const [newSQL, setNewSQL] = useState("");
    const [loadingWidgets, setLoadingWidgets] = useState<Set<string>>(new Set());
    const [aiPrompt, setAiPrompt] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);
    const [aiError, setAiError] = useState<string | null>(null);

    const addWidget = async (widget: Omit<DashboardWidget, "id">) => {
        const id = crypto.randomUUID();
        const newWidget: DashboardWidget = { ...widget, id, data: [], columns: [] };
        setWidgets((prev) => [...prev, newWidget]);
        setShowAddModal(false);
        setNewTitle("");
        setNewSQL("");

        // Auto-run
        await refreshWidget(id, widget.sql || "");
    };

    const refreshWidget = async (id: string, sql: string) => {
        if (!sql) return;
        setLoadingWidgets((prev) => new Set(prev).add(id));
        try {
            const result = await executeSQL(sql);
            setWidgets((prev) =>
                prev.map((w) =>
                    w.id === id
                        ? { ...w, data: result.rows, columns: result.columns }
                        : w
                )
            );
        } catch {
            // silent fail for widget
        } finally {
            setLoadingWidgets((prev) => {
                const next = new Set(prev);
                next.delete(id);
                return next;
            });
        }
    };

    const removeWidget = (id: string) => {
        setWidgets((prev) => prev.filter((w) => w.id !== id));
    };

    return (
        <div>
            {/* Header */}
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: "20px",
                }}
            >
                <div>
                    <h2 className="section-heading">Dashboard Builder</h2>
                    <p className="section-subheading" style={{ marginBottom: 0 }}>
                        Pin custom widgets from your queries
                    </p>
                </div>
                <button className="btn-gradient" onClick={() => setShowAddModal(true)}>
                    <Plus size={16} /> Add Widget
                </button>
            </div>

            {/* Preset buttons */}
            {widgets.length === 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card-static"
                    style={{ padding: "32px", textAlign: "center", marginBottom: "20px" }}
                >
                    <p
                        style={{
                            color: "var(--text-secondary)",
                            fontSize: "0.9rem",
                            marginBottom: "20px",
                        }}
                    >
                        Get started with preset widgets or create your own
                    </p>
                    <div
                        style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "10px",
                            justifyContent: "center",
                        }}
                    >
                        {PRESET_WIDGETS.map((pw, i) => (
                            <button
                                key={i}
                                className="btn-ghost"
                                onClick={() => addWidget(pw)}
                            >
                                <Plus size={12} /> {pw.title}
                            </button>
                        ))}
                    </div>
                </motion.div>
            )}

            {/* Widget Grid */}
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(400px, 1fr))",
                    gap: "16px",
                }}
            >
                <AnimatePresence>
                    {widgets.map((widget) => (
                        <motion.div
                            key={widget.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="glass-card-static"
                            style={{ padding: "20px", position: "relative" }}
                        >
                            {/* Widget header */}
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px",
                                    marginBottom: "16px",
                                }}
                            >
                                <GripVertical
                                    size={14}
                                    style={{
                                        color: "var(--text-tertiary)",
                                        cursor: "grab",
                                    }}
                                />
                                <h4
                                    style={{
                                        flex: 1,
                                        fontFamily: "var(--font-heading)",
                                        fontSize: "0.9rem",
                                        fontWeight: 700,
                                    }}
                                >
                                    {widget.title}
                                </h4>
                                <button
                                    className="btn-ghost"
                                    onClick={() => refreshWidget(widget.id, widget.sql || "")}
                                    style={{ padding: "4px" }}
                                    title="Refresh"
                                >
                                    <RefreshCw
                                        size={12}
                                        className={
                                            loadingWidgets.has(widget.id) ? "animate-spin" : ""
                                        }
                                    />
                                </button>
                                <button
                                    className="btn-ghost"
                                    onClick={() => removeWidget(widget.id)}
                                    style={{ padding: "4px", color: "var(--error)" }}
                                >
                                    <X size={12} />
                                </button>
                            </div>

                            {/* Widget content */}
                            {loadingWidgets.has(widget.id) && (
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        height: "200px",
                                    }}
                                >
                                    <div className="spinner" />
                                </div>
                            )}

                            {!loadingWidgets.has(widget.id) &&
                                widget.data &&
                                widget.data.length > 0 && (
                                    <>
                                        {widget.type === "metric" ? (
                                            <div
                                                style={{
                                                    textAlign: "center",
                                                    padding: "20px",
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        fontFamily: "var(--font-heading)",
                                                        fontSize: "2.5rem",
                                                        fontWeight: 800,
                                                        color: "var(--accent-primary)",
                                                    }}
                                                >
                                                    {typeof Object.values(widget.data[0])[0] ===
                                                        "number"
                                                        ? (
                                                            Object.values(widget.data[0])[0] as number
                                                        ).toLocaleString()
                                                        : String(Object.values(widget.data[0])[0])}
                                                </div>
                                            </div>
                                        ) : widget.type === "table" ? (
                                            <div style={{ overflowX: "auto", maxHeight: "300px" }}>
                                                <table className="data-table">
                                                    <thead>
                                                        <tr>
                                                            {widget.columns?.map((c) => (
                                                                <th key={c}>{c}</th>
                                                            ))}
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {widget.data.slice(0, 20).map((row, i) => (
                                                            <tr key={i}>
                                                                {widget.columns?.map((c) => {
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
                                        ) : (
                                            <DynamicChart
                                                type={widget.type}
                                                data={widget.data}
                                                columns={widget.columns || []}
                                            />
                                        )}
                                    </>
                                )}

                            {!loadingWidgets.has(widget.id) &&
                                (!widget.data || widget.data.length === 0) && (
                                    <div
                                        style={{
                                            textAlign: "center",
                                            padding: "30px",
                                            color: "var(--text-tertiary)",
                                            fontSize: "0.8rem",
                                        }}
                                    >
                                        No data — click refresh
                                    </div>
                                )}
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {/* Add Widget Modal */}
            <AnimatePresence>
                {showAddModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowAddModal(false)}
                        style={{
                            position: "fixed",
                            inset: 0,
                            background: "rgba(0,0,0,0.6)",
                            backdropFilter: "blur(8px)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            zIndex: 100,
                        }}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="glass-card-static"
                            style={{
                                width: "520px",
                                maxWidth: "90vw",
                                padding: "28px",
                            }}
                        >
                            <h3
                                className="section-heading"
                                style={{ marginBottom: "20px", display: "flex", alignItems: "center", gap: "10px" }}
                            >
                                <Plus size={20} /> Add Dashboard Widget
                            </h3>

                            {/* AI Generation Box */}
                            <div style={{
                                background: "rgba(99, 102, 241, 0.08)",
                                border: "1px solid rgba(99, 102, 241, 0.2)",
                                borderRadius: "var(--radius-lg)",
                                padding: "20px",
                                marginBottom: "24px"
                            }}>
                                <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.85rem", color: "var(--accent-primary)", fontWeight: 600, marginBottom: "10px" }}>
                                    <Sparkles size={14} /> Auto-Generate with TAI
                                </label>
                                <div style={{ display: "flex", gap: "10px" }}>
                                    <input
                                        className="glass-input"
                                        value={aiPrompt}
                                        onChange={(e) => setAiPrompt(e.target.value)}
                                        placeholder="e.g. Show me the top 5 entities as a pie chart"
                                        style={{ flex: 1 }}
                                        onKeyDown={async (e) => {
                                            if (e.key === "Enter" && aiPrompt && !isGenerating) {
                                                setIsGenerating(true);
                                                setAiError(null);
                                                try {
                                                    const res = await sendChatMessage(aiPrompt);
                                                    if (res.sql_query) {
                                                        setNewSQL(res.sql_query);
                                                        setNewTitle(res.headline || aiPrompt.slice(0, 30));
                                                        setNewType(res.suggested_viz || "table");
                                                    }
                                                } catch (err: any) {
                                                    setAiError(err.message || "Failed to generate");
                                                } finally {
                                                    setIsGenerating(false);
                                                }
                                            }
                                        }}
                                    />
                                    <button
                                        className="btn-gradient"
                                        disabled={isGenerating || !aiPrompt.trim()}
                                        onClick={async () => {
                                            setIsGenerating(true);
                                            setAiError(null);
                                            try {
                                                const res = await sendChatMessage(aiPrompt);
                                                if (res.sql_query) {
                                                    setNewSQL(res.sql_query);
                                                    setNewTitle(res.headline || aiPrompt.slice(0, 30));
                                                    setNewType(res.suggested_viz || "table");
                                                }
                                            } catch (err: any) {
                                                setAiError(err.message || "Failed to generate");
                                            } finally {
                                                setIsGenerating(false);
                                            }
                                        }}
                                    >
                                        {isGenerating ? <div className="spinner" style={{ width: 14, height: 14 }} /> : <BrainCircuit size={14} />}
                                        Generate
                                    </button>
                                </div>
                                {aiError && <div style={{ color: "var(--error)", fontSize: "0.8rem", marginTop: "8px" }}>❌ {aiError}</div>}
                            </div>

                            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "24px" }}>
                                <div style={{ flex: 1, height: "1px", background: "var(--border-color)" }} />
                                <span style={{ fontSize: "0.75rem", color: "var(--text-tertiary)", textTransform: "uppercase" }}>OR MANUAL SETUP</span>
                                <div style={{ flex: 1, height: "1px", background: "var(--border-color)" }} />
                            </div>

                            <label
                                style={{
                                    display: "block",
                                    fontSize: "0.82rem",
                                    color: "var(--text-secondary)",
                                    marginBottom: "6px",
                                }}
                            >
                                Title
                            </label>
                            <input
                                className="glass-input"
                                value={newTitle}
                                onChange={(e) => setNewTitle(e.target.value)}
                                placeholder="My Widget"
                                style={{ marginBottom: "16px" }}
                            />

                            <label
                                style={{
                                    display: "block",
                                    fontSize: "0.82rem",
                                    color: "var(--text-secondary)",
                                    marginBottom: "6px",
                                }}
                            >
                                Type
                            </label>
                            <div
                                style={{
                                    display: "flex",
                                    gap: "8px",
                                    marginBottom: "16px",
                                    flexWrap: "wrap",
                                }}
                            >
                                {WIDGET_TYPES.map((wt) => (
                                    <button
                                        key={wt.id}
                                        className={`tab-item ${newType === wt.id ? "active" : ""
                                            }`}
                                        onClick={() => setNewType(wt.id)}
                                    >
                                        {wt.icon} {wt.label}
                                    </button>
                                ))}
                            </div>

                            <label
                                style={{
                                    display: "block",
                                    fontSize: "0.82rem",
                                    color: "var(--text-secondary)",
                                    marginBottom: "6px",
                                }}
                            >
                                SQL Query
                            </label>
                            <textarea
                                className="glass-input"
                                value={newSQL}
                                onChange={(e) => setNewSQL(e.target.value)}
                                placeholder={'SELECT COUNT(*) FROM sap_sap."VBAK"'}
                                rows={4}
                                style={{
                                    fontFamily: "var(--font-code)",
                                    fontSize: "0.82rem",
                                    resize: "vertical",
                                    marginBottom: "20px",
                                }}
                            />

                            <div
                                style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}
                            >
                                <button
                                    className="btn-ghost"
                                    onClick={() => setShowAddModal(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="btn-gradient"
                                    onClick={() =>
                                        addWidget({
                                            title: newTitle || "Widget",
                                            type: newType as DashboardWidget["type"],
                                            sql: newSQL,
                                        })
                                    }
                                    disabled={!newSQL.trim()}
                                >
                                    <Plus size={14} /> Create
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
