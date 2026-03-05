/* ═══════════════════════════════════════════════════
   DashboardOverview — Premium with Spline robot (light),
   8-tab auto-cycling, metric cards with neon glows,
   live activity feed, and beautiful recharts
   ═══════════════════════════════════════════════════ */

import { useState, useEffect, useCallback } from "react";
import {
    BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, ScatterChart, Scatter,
} from "recharts";
import {
    RefreshCw, ShoppingCart, DollarSign, Users, Package,
    TrendingUp, TrendingDown, Activity,
    Shield, Globe, Clock, CheckCircle2, AlertCircle,
    Calendar, Bot, X,
} from "lucide-react";
import { fetchOverview } from "../../api/client";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from 'react-i18next';

import type { OverviewResponse } from "../../types";

// ── Palette ─────────────────────────────────────
const E = "#10b981"; // emerald
const C = "#06b6d4"; // cyan
const V = "#7c3aed"; // violet
const A = "#f59e0b"; // amber
const R = "#f43f5e"; // rose

const TT = {
    background: "#0d0d14",
    border: "1px solid #2e2e50",
    borderRadius: 10,
    fontSize: "0.76rem",
    boxShadow: "0 8px 32px rgba(0,0,0,0.8)",
    color: "#f0f0ff",
};

// ── Mock data generators ─────────────────────────
const MO = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const seed = (base: number, variance: number) => base + Math.floor(Math.random() * variance);

const monthlyOrders = MO.map((m, i) => ({ month: m, orders: seed(800, 600) + i * 28 }));
const revenueTrend = MO.map((m, i) => ({ month: m, revenue: seed(180000, 60000) + i * 8000, cost: seed(120000, 40000) + i * 5000 }));
const orderStatus = [{ name: "Completed", value: 65, color: E }, { name: "Pending", value: 20, color: A }, { name: "Cancelled", value: 15, color: R }];
const topCustomers = [
    { name: "Acme Corp", revenue: 4.82 }, { name: "TechLab GmbH", revenue: 3.91 },
    { name: "Nordic Foods", revenue: 3.24 }, { name: "SteelWorks", revenue: 2.89 }, { name: "BioMed AG", revenue: 2.61 },
];
const topProducts = [
    { name: "PROD-A001", qty: 12400 }, { name: "PROD-B012", qty: 10800 },
    { name: "PROD-C007", qty: 9200 }, { name: "PROD-D023", qty: 8100 }, { name: "PROD-E045", qty: 7600 },
];
const regions = [
    { name: "EMEA", orders: 3200, revenue: 8.2, growth: 12.3 },
    { name: "APAC", orders: 2800, revenue: 7.1, growth: 18.6 },
    { name: "AMER", orders: 2400, revenue: 6.5, growth: 8.4 },
    { name: "MEA", orders: 1100, revenue: 2.9, growth: 22.1 },
];
const radarData = [
    { subject: "Orders", A: 85, B: 90 }, { subject: "Revenue", A: 78, B: 72 },
    { subject: "Customers", A: 92, B: 85 }, { subject: "Products", A: 67, B: 80 },
    { subject: "Logistics", A: 58, B: 75 }, { subject: "Security", A: 98, B: 95 },
    { subject: "Latency", A: 72, B: 68 }, { subject: "AI Accuracy", A: 89, B: 92 }
];
const scatterData = Array.from({ length: 20 }, () => ({ x: seed(10, 90), y: seed(50000, 200000), z: seed(5, 50) }));

// ── Feed ─────────────────────────────────────────
const FEED = [
    { msg: "New order #45231 — ACME Corp — ₹18,450", time: "2m", type: "order" },
    { msg: "Query executed — top customers — 142ms", time: "5m", type: "query" },
    { msg: "PO #78432 updated — PENDING → APPROVED", time: "8m", type: "po" },
    { msg: "User admin logged in", time: "11m", type: "auth" },
    { msg: "New order #45230 — TechLab — ₹9,200", time: "14m", type: "order" },
    { msg: "Schema refreshed — 9 tables", time: "20m", type: "system" },
    { msg: "Query executed — revenue trend — 88ms", time: "24m", type: "query" },
    { msg: "Feature flag AI SQL enabled", time: "32m", type: "system" },
];
const FICON = { order: "🛒", query: "🔍", po: "📋", auth: "🔐", system: "⚙️" };

// ── Tabs ─────────────────────────────────────────
type Tab = "sales" | "orders" | "customers" | "products" | "regional" | "financial" | "inventory" | "radar";
const TABS: { key: Tab; label: string }[] = [
    { key: "sales", label: "Sales" },
    { key: "orders", label: "Orders" },
    { key: "customers", label: "Customers" },
    { key: "products", label: "Products" },
    { key: "regional", label: "Regional" },
    { key: "financial", label: "Financial" },
    { key: "inventory", label: "Inventory" },
    { key: "radar", label: "KPI Radar" },
];
const CYCLE_MS = 8000;

// ── Sub-charts ────────────────────────────────────
function SalesChart() {
    const { t } = useTranslation();
    return (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 240px", gap: 14 }}>
            <div className="card" style={{ padding: 16 }}>
                <p className="section-heading" style={{ fontSize: "0.82rem", marginBottom: 4 }}>{t("Monthly Orders")}</p>
                <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={monthlyOrders}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                        <XAxis dataKey="month" tick={{ fill: "var(--text-secondary)", fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: "var(--text-secondary)", fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={TT} />
                        <Bar dataKey="orders" fill={E} radius={[4, 4, 0, 0]} maxBarSize={28} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
            <div className="card" style={{ padding: 16 }}>
                <p className="section-heading" style={{ fontSize: "0.82rem", marginBottom: 4 }}>{t("Revenue Trend")}</p>
                <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={revenueTrend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                        <XAxis dataKey="month" tick={{ fill: "var(--text-secondary)", fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: "var(--text-secondary)", fontSize: 10 }} axisLine={false} tickLine={false}
                            tickFormatter={v => `${(v / 1000).toFixed(0)}K`} />
                        <Tooltip contentStyle={TT} formatter={(v: any) => [`₹${(v / 1000).toFixed(0)}K`]} />
                        <Area dataKey="revenue" fill={E} stroke={E} fillOpacity={0.15} strokeWidth={2} name="Revenue" />
                        <Area dataKey="cost" fill={R} stroke={R} fillOpacity={0.10} strokeWidth={2} name="Cost" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
            <div className="card" style={{ padding: 16 }}>
                <p className="section-heading" style={{ fontSize: "0.82rem", marginBottom: 8 }}>{t("Status")}</p>
                <ResponsiveContainer width="100%" height={160}>
                    <PieChart>
                        <Pie data={orderStatus} dataKey="value" innerRadius={44} outerRadius={72} paddingAngle={3}>
                            {orderStatus.map((d, i) => <Cell key={i} fill={d.color} />)}
                        </Pie>
                        <Tooltip contentStyle={TT} formatter={(v: any) => [`${v}%`]} />
                    </PieChart>
                </ResponsiveContainer>
                {orderStatus.map(s => (
                    <div key={s.name} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.72rem", marginBottom: 4 }}>
                        <div style={{ width: 7, height: 7, borderRadius: "50%", background: s.color }} />
                        <span style={{ color: "var(--text-secondary)", flex: 1 }}>{s.name}</span>
                        <span style={{ fontWeight: 700, color: "var(--text-primary)" }}>{s.value}%</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function OrdersChart() {

    return (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div className="card" style={{ padding: 16 }}>
                <p className="section-heading" style={{ fontSize: "0.82rem", marginBottom: 4 }}>12-Month Volume</p>
                <ResponsiveContainer width="100%" height={230}>
                    <AreaChart data={monthlyOrders}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                        <XAxis dataKey="month" tick={{ fill: "var(--text-secondary)", fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: "var(--text-secondary)", fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={TT} />
                        <Area dataKey="orders" fill={C} stroke={C} fillOpacity={0.12} strokeWidth={2} />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
            <div className="card" style={{ padding: 16 }}>
                <p className="section-heading" style={{ fontSize: "0.82rem", marginBottom: 16 }}>Order KPIs</p>
                {[
                    { label: "Avg Fulfillment", value: "2.4 days", c: E },
                    { label: "On-Time Delivery", value: "94.2%", c: E },
                    { label: "Return Rate", value: "1.8%", c: A },
                    { label: "Backorder Rate", value: "3.1%", c: A },
                    { label: "Customer Sat Score", value: "4.7/5", c: C },
                ].map(k => (
                    <div key={k.label} style={{
                        display: "flex", justifyContent: "space-between", alignItems: "center",
                        borderBottom: "1px solid var(--border)", paddingBottom: 10, marginBottom: 10
                    }}>
                        <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>{k.label}</span>
                        <span style={{ fontFamily: "var(--font-heading)", fontWeight: 800, fontSize: "1rem", color: k.c }}>{k.value}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function CustomersChart() {

    return (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div className="card" style={{ padding: 16 }}>
                <p className="section-heading" style={{ fontSize: "0.82rem", marginBottom: 4 }}>Top 5 by Revenue (₹M)</p>
                <ResponsiveContainer width="100%" height={230}>
                    <BarChart data={topCustomers} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                        <XAxis type="number" tick={{ fill: "var(--text-secondary)", fontSize: 10 }} axisLine={false} tickLine={false}
                            tickFormatter={v => `₹${v}M`} />
                        <YAxis type="category" dataKey="name" width={88}
                            tick={{ fill: "var(--text-secondary)", fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={TT} formatter={(v: any) => [`₹${v.toFixed(1)}M`]} />
                        <Bar dataKey="revenue" fill={C} radius={[0, 4, 4, 0]} maxBarSize={18} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
            <div className="card" style={{ padding: 16 }}>
                <p className="section-heading" style={{ fontSize: "0.82rem", marginBottom: 4 }}>Segments</p>
                <ResponsiveContainer width="100%" height={230}>
                    <PieChart>
                        <Pie data={[
                            { name: "Enterprise", value: 45, color: E },
                            { name: "Mid-Market", value: 30, color: C },
                            { name: "SMB", value: 25, color: A },
                        ]} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
                            {[E, C, A].map((c, i) => <Cell key={i} fill={c} />)}
                        </Pie>
                        <Tooltip contentStyle={TT} formatter={(v: any) => [`${v}%`]} />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

function ProductsChart() {

    return (
        <div className="card" style={{ padding: 16 }}>
            <p className="section-heading" style={{ fontSize: "0.82rem", marginBottom: 4 }}>Top Products by Qty</p>
            <ResponsiveContainer width="100%" height={260}>
                <BarChart data={topProducts}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: "var(--text-secondary)", fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "var(--text-secondary)", fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={TT} />
                    <Bar dataKey="qty" fill={V} radius={[4, 4, 0, 0]} maxBarSize={36} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}

function RegionalChart() {

    return (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div className="card" style={{ padding: 16 }}>
                <p className="section-heading" style={{ fontSize: "0.82rem", marginBottom: 4 }}>Orders by Region</p>
                <ResponsiveContainer width="100%" height={230}>
                    <BarChart data={regions}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                        <XAxis dataKey="name" tick={{ fill: "var(--text-secondary)", fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: "var(--text-secondary)", fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={TT} />
                        <Bar dataKey="orders" fill={A} radius={[4, 4, 0, 0]} maxBarSize={36} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
            <div className="card" style={{ padding: 16 }}>
                <p className="section-heading" style={{ fontSize: "0.82rem", marginBottom: 10 }}>Regional Table</p>
                <table className="data-table">
                    <thead><tr><th>Region</th><th>Orders</th><th>Revenue</th><th>Growth</th></tr></thead>
                    <tbody>
                        {regions.map(r => (
                            <tr key={r.name}>
                                <td style={{ fontWeight: 600 }}>{r.name}</td>
                                <td>{r.orders.toLocaleString()}</td>
                                <td>₹{r.revenue}M</td>
                                <td style={{ color: E, fontWeight: 700 }}>↑ {r.growth}%</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function FinancialChart() {
    const { t } = useTranslation();
    return (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
            <div className="card" style={{ padding: 16, gridColumn: "1/3" }}>
                <p className="section-heading" style={{ fontSize: "0.82rem", marginBottom: 4 }}>Revenue vs Cost (₹K)</p>
                <ResponsiveContainer width="100%" height={210}>
                    <LineChart data={revenueTrend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                        <XAxis dataKey="month" tick={{ fill: "var(--text-secondary)", fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: "var(--text-secondary)", fontSize: 10 }} axisLine={false} tickLine={false}
                            tickFormatter={v => `${(v / 1000).toFixed(0)}K`} />
                        <Tooltip contentStyle={TT} formatter={(v: any) => [`₹${(v / 1000).toFixed(0)}K`]} />
                        <Line dataKey="revenue" stroke={E} strokeWidth={2} dot={false} name="Revenue" />
                        <Line dataKey="cost" stroke={R} strokeWidth={2} dot={false} name="Cost" />
                    </LineChart>
                </ResponsiveContainer>
            </div>
            <div className="card" style={{ padding: 16 }}>
                <p className="section-heading" style={{ fontSize: "0.82rem", marginBottom: 14 }}>Summary</p>
                {[
                    { label: t("Total Revenue"), value: "₹224M", c: E },
                    { label: "Total Cost", value: "₹156M", c: R },
                    { label: "Net Profit", value: "₹68M", c: C },
                    { label: "Margin", value: "30.4%", c: A },
                ].map(k => (
                    <div key={k.label} style={{
                        display: "flex", justifyContent: "space-between",
                        borderBottom: "1px solid var(--border)", paddingBottom: 10, marginBottom: 10
                    }}>
                        <span style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>{k.label}</span>
                        <span style={{ fontFamily: "var(--font-heading)", fontWeight: 800, color: k.c }}>{k.value}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function InventoryChart() {
    const { t } = useTranslation();
    const items = [
        { material: "MAT-1001", stock: 450, reorder: 200, status: "OK" },
        { material: "MAT-2034", stock: 80, reorder: 150, status: "LOW" },
        { material: "MAT-3007", stock: 920, reorder: 300, status: "OK" },
        { material: "MAT-4012", stock: 30, reorder: 100, status: "CRITICAL" },
        { material: "MAT-5088", stock: 600, reorder: 200, status: "OK" },
    ];
    return (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div className="card" style={{ padding: 16 }}>
                <p className="section-heading" style={{ fontSize: "0.82rem", marginBottom: 4 }}>Stock Levels</p>
                <ResponsiveContainer width="100%" height={230}>
                    <BarChart data={items}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                        <XAxis dataKey="material" tick={{ fill: "var(--text-secondary)", fontSize: 9 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: "var(--text-secondary)", fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={TT} />
                        <Bar dataKey="stock" fill={E} radius={[4, 4, 0, 0]} maxBarSize={20} name="Stock" />
                        <Bar dataKey="reorder" fill={A} radius={[4, 4, 0, 0]} maxBarSize={20} name="Reorder Pt" />
                    </BarChart>
                </ResponsiveContainer>
            </div>
            <div className="card" style={{ padding: 16 }}>
                <p className="section-heading" style={{ fontSize: "0.82rem", marginBottom: 10 }}>Inventory Status</p>
                <table className="data-table">
                    <thead><tr><th>Material</th><th>Stock</th><th>Reorder</th><th>{t("Status")}</th></tr></thead>
                    <tbody>
                        {items.map(item => (
                            <tr key={item.material}>
                                <td style={{ fontFamily: "var(--font-code)", fontSize: "0.76rem" }}>{item.material}</td>
                                <td>{item.stock}</td>
                                <td>{item.reorder}</td>
                                <td>
                                    <span className={`badge ${item.status === "OK" ? "badge-green" : item.status === "LOW" ? "badge-amber" : "badge-red"}`}>
                                        {item.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function RadarKPI() {

    return (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div className="card" style={{ padding: 16 }}>
                <p className="section-heading" style={{ fontSize: "0.82rem", marginBottom: 4 }}>KPI Radar</p>
                <ResponsiveContainer width="100%" height={250}>
                    <RadarChart data={radarData}>
                        <PolarGrid stroke="var(--border)" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: "var(--text-secondary)", fontSize: 10 }} />
                        <Radar dataKey="A" stroke={E} fill={E} fillOpacity={0.18} strokeWidth={2} />
                    </RadarChart>
                </ResponsiveContainer>
            </div>
            <div className="card" style={{ padding: 16 }}>
                <p className="section-heading" style={{ fontSize: "0.82rem", marginBottom: 4 }}>Order Scatter</p>
                <ResponsiveContainer width="100%" height={250}>
                    <ScatterChart>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                        <XAxis dataKey="x" tick={{ fill: "var(--text-secondary)", fontSize: 10 }} axisLine={false} tickLine={false} name="Qty" />
                        <YAxis dataKey="y" tick={{ fill: "var(--text-secondary)", fontSize: 10 }} axisLine={false} tickLine={false}
                            tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`} name="Value" />
                        <Tooltip contentStyle={TT} formatter={(v: any, name: any) => [name === "y" ? `₹${(v / 1000).toFixed(0)}K` : v]} />
                        <Scatter data={scatterData} fill={C} fillOpacity={0.7} />
                    </ScatterChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

const CHARTS: Record<Tab, React.ComponentType> = {
    sales: SalesChart, orders: OrdersChart, customers: CustomersChart, products: ProductsChart,
    regional: RegionalChart, financial: FinancialChart, inventory: InventoryChart, radar: RadarKPI,
};

// ── Metric card ───────────────────────────────────
function MetCard({ label, value, trend, up, Icon, accent, onClick }: {
    label: string; value: string | number; trend: string;
    up: boolean; Icon: React.ElementType; accent: string; onClick?: () => void;
}) {
    const { t } = useTranslation();
    return (
        <div className="card glass" style={{ position: "relative", padding: 22, overflow: "hidden", transition: "all 0.3s ease", cursor: "pointer" }}
            onClick={onClick}
            onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = `0 8px 30px ${accent}20` }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none" }}>
            {/* Top glow bar */}
            <div style={{
                position: "absolute", top: 0, left: 0, right: 0, height: "3px",
                background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
                boxShadow: `0 0 12px ${accent}`
            }} />
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
                <div style={{
                    width: 42, height: 42, borderRadius: "var(--radius-md)",
                    background: accent + "20", display: "flex", alignItems: "center", justifyContent: "center", color: accent,
                    border: `1px solid ${accent}40`
                }}>
                    <Icon size={20} />
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                    <span style={{ fontSize: "0.76rem", fontWeight: 800, color: up ? E : R, display: "flex", alignItems: "center", gap: 4, background: up ? `${E}15` : `${R}15`, padding: "2px 8px", borderRadius: 12 }}>
                        {up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                        {trend}
                    </span>
                    <span style={{ fontSize: "0.65rem", color: "var(--text-muted)", marginTop: 4 }}>{t("vs last month")}</span>
                </div>
            </div>
            <div className="metric-label" style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: 4 }}>{label}</div>
            <div className="metric-value" style={{ color: "var(--text-primary)", fontSize: "1.8rem", fontWeight: 900, fontFamily: "var(--font-heading)" }}>
                {typeof value === "number" ? value.toLocaleString() : value}
            </div>
        </div>
    );
}



// ── Details Modal ────────────────────────────────
function DetailsModal({ isOpen, onClose, title, content, accent }: any) {
    if (!isOpen) return null;
    return (
        <div style={{ position: "fixed", inset: 0, zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
            <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.8)", backdropFilter: "blur(12px)" }} onClick={onClose} />
            <div className="card glass animate-fade-in" style={{
                position: "relative", zIndex: 1, width: "100%", maxWidth: 640,
                background: "var(--bg-card)", border: `1px solid ${accent}40`, padding: 0, overflow: "hidden"
            }}>
                <div style={{ padding: "16px 24px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", background: `${accent}10` }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ width: 8, height: 8, borderRadius: "50%", background: accent, boxShadow: `0 0 10px ${accent}` }} />
                        <h2 style={{ fontSize: "1.1rem", fontWeight: 900, color: "var(--text-primary)" }}>{title}</h2>
                    </div>
                    <button className="btn-ghost" onClick={onClose} style={{ padding: 4 }}>
                        <X size={20} />
                    </button>
                </div>
                <div style={{ padding: 24, maxHeight: "70vh", overflowY: "auto" }}>
                    {content}
                </div>
                <div style={{ padding: "16px 24px", borderTop: "1px solid var(--border)", display: "flex", justifyContent: "flex-end", gap: 12, background: "rgba(255,255,255,0.02)" }}>
                    <button className="btn-ghost" style={{ fontSize: "0.8rem" }} onClick={onClose}>Close</button>
                    <button className="btn-primary" style={{ background: accent, border: "none", fontSize: "0.8rem", height: 32, padding: "0 16px" }}>Execute Action</button>
                </div>
            </div>
        </div>
    );
}

// ── New Utility Components ───────────────────────
function ProjectPulse({ onClick }: any) {

    const steps = [
        { label: "SAP Integration", status: "complete", time: "Feb 24", icon: <CheckCircle2 size={12} color={E} /> },
        { label: "AI Neural Core", status: "current", time: "Mar 04", icon: <Clock size={12} color={C} /> },
        { label: "Predictive Module", status: "pending", time: "Mar 15", icon: <AlertCircle size={12} color={A} /> },
        { label: "Global Rollout", status: "pending", time: "Apr 01", icon: <Globe size={12} color={V} /> },
    ];
    return (
        <div className="card glass" style={{ height: "100%", padding: 20, cursor: "pointer" }} onClick={() => onClick("Roadmap", "detailed_roadmap")}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}>
                <Calendar size={16} color={V} />
                <span style={{ fontWeight: 800, fontSize: "0.8rem", color: "var(--text-primary)" }}>Roadmap Status</span>
            </div>
            <div style={{ position: "relative" }}>
                <div style={{ position: "absolute", left: 7, top: 0, bottom: 0, width: 1, background: "var(--border)", zIndex: 0 }} />
                {steps.map((s, i) => (
                    <div key={i} style={{ display: "flex", gap: 14, marginBottom: 16, position: "relative", zIndex: 1 }}>
                        <div style={{
                            width: 16, height: 16, borderRadius: "50%",
                            background: s.status === 'complete' ? E : s.status === 'current' ? C : 'var(--bg-card)',
                            border: `2px solid ${s.status === 'complete' ? E : s.status === 'current' ? C : 'var(--border)'}`,
                            boxShadow: s.status === 'current' ? `0 0 10px ${C}` : 'none',
                            display: "flex", alignItems: "center", justifyContent: "center"
                        }}>
                            {s.status === 'complete' && <CheckCircle2 size={10} color="#fff" />}
                        </div>
                        <div>
                            <p style={{ fontSize: "0.74rem", fontWeight: 700, color: s.status === 'pending' ? 'var(--text-muted)' : 'var(--text-primary)' }}>{s.label}</p>
                            <p style={{ fontSize: "0.6rem", color: "var(--text-muted)" }}>{s.time}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function PredictionTile({ onClick }: any) {

    return (
        <div className="card glass" style={{ height: "100%", padding: 20, background: `linear-gradient(135deg, ${C}08, transparent)`, cursor: "pointer" }}
            onClick={() => onClick("Predictive Insights", "prediction_details")}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                <Bot size={18} color={C} />
                <span style={{ fontWeight: 800, fontSize: "0.85rem" }}>Predictive Growth</span>
            </div>
            <div style={{ textAlign: "center", padding: "10px 0" }}>
                <div style={{ fontSize: "2.2rem", fontWeight: 900, color: C, letterSpacing: "-2px" }}>+22%</div>
                <p style={{ fontSize: "0.65rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>Projected Q2 Lift</p>
            </div>
            <div style={{ marginTop: 12, height: 40, background: "rgba(255,255,255,0.02)", borderRadius: 6, display: "flex", alignItems: "center", padding: "0 10px", gap: 10 }}>
                <div style={{ flex: 1, height: 4, background: "var(--border)", borderRadius: 2 }}>
                    <div style={{ width: "75%", height: "100%", background: C, borderRadius: 2 }} />
                </div>
                <span style={{ fontSize: "0.65rem", fontWeight: 700, color: C }}>75% Confidence</span>
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════
export default function DashboardOverview() {
    const { theme } = useTheme();
    const { t } = useTranslation();

    const [activeTab, setActiveTab] = useState<Tab>("sales");
    const [tabIdx, setTabIdx] = useState(0);
    const [progress, setProgress] = useState(0);
    const [paused, setPaused] = useState(false);
    const [overview, setOverview] = useState<OverviewResponse | null>(null);
    const [timeStr, setTimeStr] = useState(new Date().toLocaleTimeString());
    const [modal, setModal] = useState({ open: false, title: "", content: null as any, accent: C });

    // Clock & Data
    useEffect(() => {
        const t = setInterval(() => setTimeStr(new Date().toLocaleTimeString()), 1000);
        fetchOverview().then(setOverview).catch(() => { });
        return () => clearInterval(t);
    }, []);

    // Fluctuating Stats Effect
    const [fluctuate, setFluctuate] = useState(0);

    // Modal Handler
    const openDetails = (title: string, type: string) => {
        let content = null;
        let accent = C;

        if (type === "detailed_roadmap") {
            accent = V;
            content = (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    <div className="card" style={{ padding: 16, background: "rgba(255,255,255,0.02)" }}>
                        <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: 12 }}>Detailed project milestones and AI integration phases.</p>
                        {[
                            { step: "Phase 1: SAP Data Connect", date: "Jan 15", desc: "Established secure RFC link with S/4HANA core.", done: true },
                            { step: "Phase 2: Neural Mapping", date: "Feb 05", desc: "Trained vision models on logistics flow patterns.", done: true },
                            { step: "Phase 3: Real-time Agents", date: "Mar 01", desc: "Deployed Pydantic-based agentic workflows.", done: true },
                            { step: "Phase 4: Global Predictive", date: "Apr 20", desc: "Scaling inference to all regional warehouses.", done: false },
                        ].map((m, i) => (
                            <div key={i} style={{ padding: 10, borderLeft: `2px solid ${m.done ? E : 'var(--border)'}`, marginBottom: 10, background: "rgba(0,0,0,0.1)" }}>
                                <div style={{ display: "flex", justifyContent: "space-between" }}>
                                    <span style={{ fontWeight: 800, fontSize: "0.8rem" }}>{m.step}</span>
                                    <span style={{ fontSize: "0.65rem", color: "var(--text-muted)" }}>{m.date}</span>
                                </div>
                                <p style={{ fontSize: "0.74rem", color: "var(--text-muted)", marginTop: 4 }}>{m.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            );
        } else if (type === "prediction_details") {
            accent = C;
            content = (
                <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                    <div style={{ padding: 20, background: `${C}10`, borderRadius: 12, border: `1px solid ${C}30` }}>
                        <h3 style={{ fontSize: "1.2rem", fontWeight: 900, color: C, marginBottom: 8 }}>Q2 Revenue Forecast</h3>
                        <p style={{ fontSize: "0.85rem" }}>The AI predicts a <strong style={{ color: E }}>₹48M</strong> growth based on current APAC trends and inventory optimization.</p>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                        <div className="card" style={{ padding: 16 }}>
                            <p style={{ fontSize: "0.65rem", fontWeight: 800 }}>CONFIDENCE</p>
                            <p style={{ fontSize: "1.4rem", fontWeight: 900 }}>88.4%</p>
                        </div>
                        <div className="card" style={{ padding: 16 }}>
                            <p style={{ fontSize: "0.65rem", fontWeight: 800 }}>ACCURACY</p>
                            <p style={{ fontSize: "1.4rem", fontWeight: 900 }}>99.2%</p>
                        </div>
                    </div>
                </div>
            );
        } else if (type === "intel_hub") {
            accent = E;
            content = (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: 20, background: "#000", borderRadius: 12, border: "1px solid #333" }}>
                        <div className="animate-pulse" style={{ width: 12, height: 12, background: E, borderRadius: "50%", boxShadow: `0 0 10px ${E}` }} />
                        <span style={{ fontFamily: "var(--font-code)", fontSize: "0.9rem", color: E }}>AGENT_CORE_ACTIVE: INFRA_OPTIMIZED</span>
                    </div>
                    <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                        The Intelligence Hub is currently processing 17,422 data packets per second from SAP S/4HANA.
                        AI Routing has reduced database latency by <span style={{ color: C }}>14.2%</span> and auto-scaled 3 query clusters.
                    </div>
                </div>
            );
        } else if (type === "metric_details") {
            accent = A;
            content = (
                <div style={{ padding: 20 }}>
                    <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>Loading historical trend analysis for <strong>{title}</strong>...</p>
                    <div style={{ height: 200, background: "rgba(255,255,255,0.02)", borderRadius: 12, marginTop: 20, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Activity className="animate-spin-slow" size={40} color="var(--border)" />
                    </div>
                </div>
            );
        }

        setModal({ open: true, title, content, accent });
    };

    // Auto-cycle
    const advance = useCallback(() => {
        setTabIdx(prev => {
            const next = (prev + 1) % TABS.length;
            setActiveTab(TABS[next].key);
            return next;
        });
        setProgress(0);
    }, []);

    useEffect(() => {
        if (paused) return;
        const step = 100 / (CYCLE_MS / 100);
        const pi = setInterval(() => {
            setProgress(p => { if (p >= 100) return 0; return p + step; });
            setFluctuate(prev => (prev + 1) % 100);
        }, 100);
        const ti = setTimeout(advance, CYCLE_MS);
        return () => { clearInterval(pi); clearTimeout(ti); };
    }, [paused, tabIdx, advance]);

    const metrics = [
        { label: t("Total Sales Orders"), value: (overview?.total_rows ?? 37512) + (fluctuate % 5), trend: "+12.4%", up: true, Icon: ShoppingCart, accent: E, onClick: () => openDetails("Sales Orders", "metric_details") },
        { label: t("Total Revenue"), value: "₹224M", trend: "+8.1%", up: true, Icon: DollarSign, accent: C, onClick: () => openDetails("Revenue Deep-Dive", "metric_details") },
        { label: t("Active Customers"), value: 1842 + (fluctuate % 3), trend: "+3.2%", up: true, Icon: Users, accent: A, onClick: () => openDetails("Customer Segments", "metric_details") },
        { label: t("Open POs"), value: 318, trend: "-5.1%", up: false, Icon: Package, accent: R, onClick: () => openDetails("Purchase Orders", "metric_details") },
    ];

    const ChartContent = CHARTS[activeTab];

    return (
        <div style={{ position: "relative", minHeight: "100vh", paddingBottom: 40 }}>
            {/* Ambient Base Glows — More Complex */}
            {theme !== "light" && (
                <>
                    <div style={{ position: "fixed", top: "-10%", left: "10%", width: 800, height: 800, background: "var(--accent-emerald)", filter: "blur(250px)", opacity: 0.08, pointerEvents: "none", zIndex: 0 }} />
                    <div style={{ position: "fixed", bottom: "-10%", right: "10%", width: 800, height: 800, background: "var(--accent-violet)", filter: "blur(250px)", opacity: 0.08, pointerEvents: "none", zIndex: 0 }} />
                    <div style={{ position: "fixed", top: "40%", right: "20%", width: 400, height: 400, background: "var(--accent-cyan)", filter: "blur(200px)", opacity: 0.04, pointerEvents: "none", zIndex: 0 }} />
                </>
            )}

            {/* ── Light mode: Spline robot background ──────── */}
            {theme === "light" && (
                <div style={{
                    position: "fixed", top: 0, left: "var(--sidebar-width)", right: 0, bottom: 0,
                    zIndex: 0, pointerEvents: "none", overflow: "hidden",
                }}>
                    <iframe
                        src="https://my.spline.design/r4xbot-mFndQnULXYoYBoFchmIJApPY/"
                        frameBorder="0"
                        style={{ width: "100%", height: "100%", border: "none", opacity: 0.18, pointerEvents: "all" }}
                        title="TAI Bot Background"
                    />
                    <div style={{
                        position: "absolute", inset: 0,
                        background: "rgba(240,242,255,0.5)",
                        backdropFilter: "blur(2px)",
                        pointerEvents: "none",
                    }} />
                </div>
            )}

            {/* ── Main content ──────────────────────────────── */}
            <div style={{ position: "relative", zIndex: 1, padding: "0 10px" }}>
                {/* Modern Header */}
                <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 24 }}>
                    <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                            <div className="badge-violet" style={{ padding: "3px 10px", borderRadius: 4, fontSize: "0.6rem" }}>CORE COMMAND</div>
                            <div style={{ width: 40, height: 1, background: "var(--border)" }} />
                        </div>
                        <h1 style={{ fontFamily: "var(--font-heading)", fontSize: "2rem", fontWeight: 900, letterSpacing: "-0.03em", color: "var(--text-primary)" }}>
                            Global Intelligence Center
                        </h1>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 16, background: "var(--bg-card)", padding: "10px 18px", borderRadius: "var(--radius-lg)", border: "1px solid var(--border)" }}>
                        <div style={{ textAlign: "right" }}>
                            <p style={{ fontSize: "0.65rem", color: "var(--text-muted)", fontWeight: 800, textTransform: "uppercase" }}>{t("SYSTEM TIME")}</p>
                            <p style={{ fontFamily: "var(--font-code)", fontSize: "0.95rem", color: C, fontWeight: 700 }}>{timeStr}</p>
                        </div>
                        <div style={{ width: 1, height: 24, background: "var(--border)" }} />
                        <button className="btn-ghost" style={{ padding: 8 }} onClick={() => fetchOverview().then(setOverview).catch(() => { })}>
                            <RefreshCw size={16} className="animate-spin-slow" />
                        </button>
                    </div>
                </div>

                {/* ── BENTO GRID LAYOUT ────────────────────────── */}
                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(6, 1fr)",
                    gridAutoRows: "minmax(130px, auto)",
                    gap: 18
                }}>

                    {/* Left Column Group - Main Metrics */}
                    <div style={{ gridColumn: "span 2", gridRow: "span 1" }}>
                        <MetCard {...metrics[0]} />
                    </div>
                    <div style={{ gridColumn: "span 2", gridRow: "span 1" }}>
                        <MetCard {...metrics[1]} />
                    </div>

                    {/* Middle Column Group - AI & Security Assets */}
                    <div style={{ gridColumn: "span 1", gridRow: "span 2" }}>
                        <div className="card glass" style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 20, position: "relative", overflow: "hidden", cursor: "pointer" }}
                            onClick={() => openDetails("AI Intelligence Hub", "intel_hub")}>
                            <div style={{ position: "absolute", top: -20, left: -20, width: 100, height: 100, background: E, filter: "blur(40px)", opacity: 0.1 }} />
                            <div className="animate-float" style={{
                                width: 105, height: 105, borderRadius: "50%",
                                background: `radial-gradient(circle at 30% 30%, ${E}, ${C})`,
                                boxShadow: `0 0 30px ${E}40, inset 0 0 20px rgba(255,255,255,0.4)`,
                                display: "flex", alignItems: "center", justifyContent: "center",
                                flexDirection: "column", border: "2px solid rgba(255,255,255,0.1)"
                            }}>
                                <span style={{ fontSize: "1.4rem", fontWeight: 900, color: "#fff", textShadow: "0 2px 4px rgba(0,0,0,0.3)" }}>98%</span>
                                <span style={{ fontSize: "0.5rem", fontWeight: 700, color: "rgba(255,255,255,0.8)", textTransform: "uppercase" }}>Optimal</span>
                            </div>
                            <p style={{ marginTop: 14, fontSize: "0.78rem", fontWeight: 800, color: "var(--text-primary)" }}>{t("Intelligence")}</p>
                            <p style={{ fontSize: "0.6rem", color: "var(--text-muted)", textAlign: "center", marginTop: 2 }}>{t("SAP Core Pulse")}</p>
                        </div>
                    </div>

                    <div style={{ gridColumn: "span 1", gridRow: "span 2" }}>
                        <div className="card glass" style={{ height: "100%", padding: 20, display: "flex", flexDirection: "column", gap: 12, cursor: "pointer" }}
                            onClick={() => openDetails("Gateway Security", "intel_hub")}>
                            <div style={{ color: A }}><Shield size={20} /></div>
                            <h3 style={{ fontSize: "0.85rem", fontWeight: 800 }}>{t("Gateway")}</h3>
                            <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
                                <div style={{ fontSize: "1.2rem", fontWeight: 900, color: "var(--text-primary)" }}>{t("3-LAYER")}</div>
                                <div style={{ fontSize: "0.6rem", color: E, fontWeight: 700 }}>{t("PROTECTION")}</div>
                            </div>
                            <div style={{ height: 4, width: "100%", background: "rgba(255,255,255,0.05)", borderRadius: 2, overflow: "hidden" }}>
                                <div style={{ height: "100%", width: "100%", background: E, boxShadow: `0 0 8px ${E}` }} />
                            </div>
                        </div>
                    </div>

                    <div style={{ gridColumn: "span 2", gridRow: "span 1" }}>
                        <MetCard {...metrics[2]} />
                    </div>
                    <div style={{ gridColumn: "span 2", gridRow: "span 1" }}>
                        <MetCard {...metrics[3]} />
                    </div>

                    {/* Large Content Block - Main Charts */}
                    <div style={{ gridColumn: "span 4", gridRow: "span 3" }}>
                        <div className="card glass" style={{ height: "100%", overflow: "hidden" }}>
                            <div className="progress-bar">
                                <div className="progress-fill" style={{ width: `${Math.min(progress, 100)}%` }} />
                            </div>
                            <div
                                style={{ overflowX: "auto", borderBottom: "1px solid var(--border)", padding: "4px 14px", display: "flex", gap: 2 }}
                                onMouseEnter={() => setPaused(true)}
                                onMouseLeave={() => setPaused(false)}
                            >
                                {TABS.map((tab, i) => (
                                    <button
                                        key={tab.key}
                                        className={`tab-item ${activeTab === tab.key ? "active" : ""}`}
                                        onClick={() => { setActiveTab(tab.key); setTabIdx(i); setProgress(0); setPaused(true); setTimeout(() => setPaused(false), 20000); }}
                                        style={{ flexShrink: 0, margin: "10px 0", fontSize: "0.78rem" }}
                                    >
                                        {t(tab.label)}
                                    </button>
                                ))}
                            </div>
                            <div style={{ padding: 24, minHeight: 400 }} key={activeTab} className="animate-fade-in">
                                <ChartContent />
                            </div>
                        </div>
                    </div>

                    {/* Right Block - KPI Cluster */}
                    <div style={{ gridColumn: "span 2", gridRow: "span 3" }}>
                        <div className="card glass" style={{ height: "100%", padding: 20, display: "flex", flexDirection: "column", cursor: "pointer" }}
                            onClick={() => openDetails("Performance Analysis", "intel_hub")}>
                            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                                <div style={{ width: 10, height: 10, borderRadius: "50%", background: `linear-gradient(45deg, ${E}, ${C})`, boxShadow: `0 0 10px ${C}` }} />
                                <h3 style={{ fontSize: "0.95rem", fontWeight: 800 }}>{t("Performance Radar")}</h3>
                            </div>

                            <div style={{ flex: 1, minHeight: 320 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <RadarChart data={radarData}>
                                        <PolarGrid stroke="var(--border)" strokeOpacity={0.5} />
                                        <PolarAngleAxis dataKey="subject" tick={{ fill: "var(--text-secondary)", fontSize: 9, fontWeight: 700 }} />
                                        <Radar name="Target" dataKey="B" stroke={V} fill={V} fillOpacity={0.05} strokeWidth={2} />
                                        <Radar name="Current" dataKey="A" stroke={E} fill={E} fillOpacity={0.2} strokeWidth={2} />
                                        <Tooltip contentStyle={TT} />
                                    </RadarChart>
                                </ResponsiveContainer>
                            </div>

                            <div style={{ marginTop: 15, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                                <div style={{ background: "rgba(255,255,255,0.02)", padding: 12, borderRadius: 12, border: "1px solid var(--border)" }}>
                                    <p style={{ fontSize: "0.55rem", color: "var(--text-muted)", fontWeight: 800, marginBottom: 2 }}>LATENCY</p>
                                    <p style={{ fontSize: "1rem", fontWeight: 900, color: C }}>{40 + (fluctuate % 5)}ms</p>
                                </div>
                                <div style={{ background: "rgba(255,255,255,0.02)", padding: 12, borderRadius: 12, border: "1px solid var(--border)" }}>
                                    <p style={{ fontSize: "0.55rem", color: "var(--text-muted)", fontWeight: 800, marginBottom: 2 }}>UPTIME</p>
                                    <p style={{ fontSize: "1rem", fontWeight: 900, color: E }}>99.9%</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bottom Row - Data Streams, Roadmap, and Intelligence */}
                    <div style={{ gridColumn: "span 3", gridRow: "span 2" }}>
                        <div className="card glass" style={{ height: "100%", padding: 0, overflow: "hidden" }}>
                            <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 8 }}>
                                <Activity size={18} color={R} />
                                <span style={{ fontWeight: 800, fontSize: "0.85rem" }}>Neural Transaction Stream</span>
                            </div>
                            <div style={{ height: 260, overflowY: "auto", padding: "12px 16px" }}>
                                {FEED.map((item, i) => (
                                    <div key={i} style={{
                                        display: "flex", alignItems: "center", gap: 12, padding: "10px 12px",
                                        marginBottom: 8, borderRadius: 8, background: "rgba(255,255,255,0.01)",
                                        border: "1px solid transparent", transition: "all 0.2s"
                                    }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.background = "rgba(255,255,255,0.03)" }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = "transparent"; e.currentTarget.style.background = "rgba(255,255,255,0.01)" }}>
                                        <div style={{ fontSize: "1rem" }}>{FICON[item.type as keyof typeof FICON]}</div>
                                        <div style={{ flex: 1, fontSize: "0.75rem", color: "var(--text-secondary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.msg}</div>
                                        <div style={{ fontSize: "0.6rem", color: "var(--text-muted)", fontFamily: "var(--font-code)" }}>{item.time}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div style={{ gridColumn: "span 1", gridRow: "span 2" }}>
                        <ProjectPulse onClick={openDetails} />
                    </div>

                    <div style={{ gridColumn: "span 2", gridRow: "span 2" }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: 18, height: "100%" }}>
                            <div style={{ flex: 1 }}>
                                <PredictionTile onClick={openDetails} />
                            </div>
                            <div className="card glass" style={{ flex: 1.5, background: "#050508CC", border: `1px solid ${V}50`, padding: 16, cursor: "pointer" }}
                                onClick={() => openDetails("System Agent Log", "intel_hub")}>
                                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                                    <Bot size={16} color={V} />
                                    <span style={{ fontWeight: 900, fontSize: "0.75rem", color: V, letterSpacing: "0.05em" }}>SYSTEM AGENT</span>
                                </div>
                                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                                    {[
                                        { color: C, text: "Cache optimized." },
                                        { color: E, text: "SAP Sync Active." },
                                        { color: A, text: "No threats." }
                                    ].map((sys, i) => (
                                        <div key={i} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                                            <div style={{ width: 4, height: 4, borderRadius: "50%", background: sys.color }} />
                                            <p style={{ fontSize: "0.65rem", color: "var(--text-secondary)", fontFamily: "var(--font-code)" }}>{sys.text}</p>
                                        </div>
                                    ))}
                                    <div style={{ marginTop: 6, padding: 8, background: `${V}15`, borderRadius: 6, border: `1px dashed ${V}40` }}>
                                        <p style={{ fontSize: "0.68rem", color: "var(--text-primary)", lineHeight: 1.4 }}>
                                            APAC showing strong <strong style={{ color: E }}>+18%</strong> trend. Stocking recommended.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <DetailsModal
                isOpen={modal.open}
                onClose={() => setModal({ ...modal, open: false })}
                title={modal.title}
                content={modal.content}
                accent={modal.accent}
            />
        </div>
    );
}
