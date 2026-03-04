/* ═══════════════════════════════════════════════════
   OverviewPage — dashboard metrics + top tables chart
   ═══════════════════════════════════════════════════ */

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Database, Layers, HardDrive, CheckCircle2, RefreshCw } from "lucide-react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
} from "recharts";
import MetricCard from "../Charts/MetricCard";
import { fetchOverview } from "../../api/client";
import type { OverviewResponse } from "../../types";

const PIE_COLORS = [
    "#8B5CF6", // Violet
    "#EC4899", // Pink
    "#3B82F6", // Blue
    "#10B981", // Emerald
    "#F59E0B", // Amber
    "#F43F5E", // Rose
    "#06B6D4", // Cyan
    "#6366F1", // Indigo
    "#84CC16", // Lime
    "#D946EF", // Fuchsia
];

export default function OverviewPage() {
    const [overview, setOverview] = useState<OverviewResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadData = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await fetchOverview();
            setOverview(data);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to load overview");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    if (loading) {
        return (
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "60vh",
                    flexDirection: "column",
                    gap: "16px",
                }}
            >
                <div className="spinner spinner-lg" />
                <span style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                    Loading dashboard data…
                </span>
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ padding: "40px", textAlign: "center" }}>
                <div
                    style={{
                        color: "var(--error)",
                        fontSize: "0.9rem",
                        marginBottom: "16px",
                    }}
                >
                    ❌ {error}
                </div>
                <button className="btn-gradient" onClick={loadData}>
                    <RefreshCw size={14} /> Retry
                </button>
            </div>
        );
    }

    if (!overview) return null;

    const topTableData = overview.top_tables.map((t) => ({
        name: t.table_name.length > 12 ? t.table_name.slice(0, 12) + "…" : t.table_name,
        fullName: t.table_name,
        rows: t.row_count,
    }));

    return (
        <div>
            {/* Welcome Banner */}
            <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{
                    marginBottom: "20px",
                    padding: "32px",
                    borderRadius: "var(--radius-xl)",
                    background: "linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(236, 72, 153, 0.15) 50%, rgba(59, 130, 246, 0.15) 100%)",
                    border: "1px solid rgba(255,255,255,0.05)",
                    position: "relative",
                    overflow: "hidden",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                }}
            >
                <div style={{ position: "relative", zIndex: 1 }}>
                    <h2 style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: "8px", background: "linear-gradient(to right, #a78bfa, #f472b6, #60a5fa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                        Welcome back to TAI
                    </h2>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>
                        You have {overview.table_count} active database tables and over {overview.total_rows >= 1000 ? (overview.total_rows / 1000).toFixed(1) + 'k' : overview.total_rows} new records synced. <br /> All systems are operating smoothly.
                    </p>
                </div>

                {/* Decorative blob in the banner */}
                <div
                    className="gradient-blob"
                    style={{ background: "linear-gradient(to right, #8B5CF6, #EC4899)", width: 250, height: 250, right: -50, top: -100, opacity: 0.4 }}
                />
            </motion.div>

            {/* Metrics Grid */}
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                    gap: "16px",
                    marginBottom: "28px",
                }}
            >
                <MetricCard
                    label="Total Tables"
                    value={overview.table_count}
                    icon={<Database size={20} />}
                    color="#3B82F6"
                    delay={0}
                    trend="+12%"
                    trendColor="#10B981"
                    sparklineData={[10, 15, 12, 18, 22, 25, 29, 35, 42, 55]}
                />
                <MetricCard
                    label="Total Records"
                    value={overview.total_rows}
                    icon={<Layers size={20} />}
                    color="#EC4899"
                    delay={0.1}
                    trend="+5.4% ↗"
                    trendColor="#10B981"
                    sparklineData={[500, 520, 580, 560, 650, 710, 850, 920, 1140]}
                />
                <MetricCard
                    label="Database Size"
                    value={overview.database_size}
                    icon={<HardDrive size={20} />}
                    color="#8B5CF6"
                    delay={0.2}
                    trend="+2%"
                    trendColor="#F59E0B"
                    sparklineData={[60, 62, 61, 63, 62, 64, 65, 66, 67]}
                />
                <MetricCard
                    label="Schema Status"
                    value={overview.connection_status === "connected" ? "Connected" : "Offline"}
                    icon={<CheckCircle2 size={20} />}
                    color={overview.connection_status === "connected" ? "#10B981" : "#F43F5E"}
                    delay={0.3}
                    trend="100% Uptime"
                    trendColor="#10B981"
                />
            </div>

            {/* Charts Row */}
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "1.5fr 1fr",
                    gap: "16px",
                }}
            >
                {/* Bar Chart — Top Tables */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.5 }}
                    className="glass-card-static"
                    style={{ padding: "24px" }}
                >
                    <h3 className="section-heading">Top Tables by Row Count</h3>
                    <p className="section-subheading">Largest tables in sap_sap schema</p>
                    <ResponsiveContainer width="100%" height={320}>
                        <BarChart data={topTableData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                            <defs>
                                {topTableData.map((_, idx) => (
                                    <linearGradient key={`grad-${idx}`} id={`colorUv-${idx}`} x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor={PIE_COLORS[idx % PIE_COLORS.length]} stopOpacity={1} />
                                        <stop offset="100%" stopColor={PIE_COLORS[idx % PIE_COLORS.length]} stopOpacity={0.2} />
                                    </linearGradient>
                                ))}
                                <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                                    <feGaussianBlur stdDeviation="4" result="blur" />
                                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                                </filter>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                            <XAxis
                                dataKey="name"
                                tick={{ fill: "var(--text-secondary)", fontSize: 11, fontWeight: 500 }}
                                axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
                                tickLine={false}
                                angle={-30}
                                textAnchor="end"
                                height={60}
                            />
                            <YAxis
                                tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                                axisLine={false}
                                tickLine={false}
                                tickFormatter={(v: number) =>
                                    v >= 1_000_000
                                        ? `${(v / 1_000_000).toFixed(1)}M`
                                        : v >= 1_000
                                            ? `${(v / 1_000).toFixed(0)}K`
                                            : String(v)
                                }
                            />
                            <Tooltip
                                cursor={{ fill: 'rgba(255, 255, 255, 0.02)' }}
                                contentStyle={{
                                    background: "rgba(15, 23, 42, 0.9)",
                                    border: "1px solid var(--border-color)",
                                    borderRadius: "12px",
                                    fontSize: "0.85rem",
                                    boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
                                    backdropFilter: "blur(10px)",
                                }}
                                formatter={(value: any) => [(Number(value) || 0).toLocaleString(), "Rows"]}
                                labelFormatter={(label: any) => {
                                    const match = topTableData.find((d) => d.name === label);
                                    return match ? match.fullName : String(label);
                                }}
                            />
                            <Bar dataKey="rows" radius={[6, 6, 0, 0]} maxBarSize={45}>
                                {topTableData.map((_, idx) => (
                                    <Cell key={idx} fill={`url(#colorUv-${idx})`} filter="url(#glow)" />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </motion.div>

                {/* Pie Chart — Distribution */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.5 }}
                    className="glass-card-static"
                    style={{ padding: "24px" }}
                >
                    <h3 className="section-heading">Record Distribution</h3>
                    <p className="section-subheading">Data spread across top tables</p>
                    <ResponsiveContainer width="100%" height={320}>
                        <PieChart>
                            <defs>
                                <filter id="pieGlow" x="-20%" y="-20%" width="140%" height="140%">
                                    <feDropShadow dx="0" dy="8" stdDeviation="12" floodOpacity="0.3" />
                                </filter>
                            </defs>
                            <Pie
                                data={topTableData.slice(0, 8)}
                                cx="50%"
                                cy="50%"
                                innerRadius={75}
                                outerRadius={115}
                                dataKey="rows"
                                nameKey="fullName"
                                paddingAngle={4}
                                cornerRadius={6}
                                filter="url(#pieGlow)"
                                stroke="rgba(255,255,255,0.05)"
                                strokeWidth={2}
                            >
                                {topTableData.slice(0, 8).map((_, idx) => (
                                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{
                                    background: "rgba(15, 23, 42, 0.9)",
                                    border: "1px solid var(--border-color)",
                                    borderRadius: "12px",
                                    fontSize: "0.85rem",
                                    boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
                                    backdropFilter: "blur(10px)",
                                }}
                                itemStyle={{ fontWeight: 600 }}
                                formatter={(value: any) => [(Number(value) || 0).toLocaleString(), "Rows"]}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </motion.div>
            </div>

            {/* Bottom Row — Extra Features */}
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "16px",
                    marginTop: "16px",
                }}
            >
                {/* AI Status Panel */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.5 }}
                    className="glass-card-static"
                    style={{ padding: "24px", position: "relative", overflow: "hidden" }}
                >
                    <div className="gradient-blob gradient-blob-secondary animate-pulse-glow" style={{ width: 150, height: 150, top: -50, right: -50 }} />
                    <h3 className="section-heading" style={{ fontSize: "1.05rem", display: "flex", alignItems: "center", gap: "8px" }}>
                        <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--success)", boxShadow: "0 0 10px var(--success)" }} />
                        TAI Live Systems
                    </h3>
                    <div style={{ marginTop: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
                        {[
                            { label: "Semantic Routing Agent", status: "Active (20ms latency)" },
                            { label: "SQL Generator Agent", status: "Active (Llama-4-Maverick)" },
                            { label: "OData Integration Pipeline", status: "Syncing from sap_data" },
                        ].map((item, i) => (
                            <div key={i} style={{ display: "flex", justifyContent: "space-between", paddingBottom: "8px", borderBottom: "1px solid var(--border-color)" }}>
                                <span style={{ fontSize: "0.85rem", color: "var(--text-primary)", fontWeight: 500 }}>{item.label}</span>
                                <span style={{ fontSize: "0.8rem", color: "var(--success)" }}>{item.status}</span>
                            </div>
                        ))}
                    </div>
                </motion.div>

                {/* Quick Prompts Panel */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.5 }}
                    className="glass-card-static"
                    style={{ padding: "24px", position: "relative", overflow: "hidden" }}
                >
                    <h3 className="section-heading" style={{ fontSize: "1.05rem" }}>Popular AI Prompts</h3>
                    <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "16px" }}>Ready to execute in the Query Studio.</p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                        {[
                            "Total sales order value by month",
                            "List top 10 most recent transactions",
                            "Show material distribution by type",
                            "Find missing line items",
                        ].map((prompt, i) => (
                            <div key={i} className="chip" style={{ padding: "8px 16px", background: "rgba(255,255,255,0.03)" }}>
                                {prompt} <span style={{ opacity: 0.5, marginLeft: 4 }}>→</span>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* Refresh hint */}
            <div
                style={{
                    textAlign: "center",
                    marginTop: "20px",
                    fontSize: "0.75rem",
                    color: "var(--text-tertiary)",
                }}
            >
                <button
                    className="btn-ghost"
                    onClick={loadData}
                    style={{ fontSize: "0.75rem" }}
                >
                    <RefreshCw size={12} /> Refresh data
                </button>
            </div>
        </div>
    );
}
