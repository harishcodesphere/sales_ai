/* ═══════════════════════════════════════════════════
   DashboardOverview — Premium with Spline robot (light),
   8-tab auto-cycling, metric cards with neon glows,
   live activity feed, and beautiful recharts
   ═══════════════════════════════════════════════════ */

import { useState, useEffect, useRef, useCallback } from "react";
import {
    BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, ScatterChart, Scatter,
} from "recharts";
import {
    RefreshCw, ShoppingCart, DollarSign, Users, Package,
    TrendingUp, TrendingDown, Activity, Zap,
} from "lucide-react";
import { fetchOverview } from "../../api/client";
import { useTheme } from "../../contexts/ThemeContext";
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
    { subject: "Orders", A: 85 }, { subject: "Revenue", A: 78 }, { subject: "Customers", A: 92 },
    { subject: "Products", A: 67 }, { subject: "Vendors", A: 72 }, { subject: "Logistics", A: 58 },
];
const scatterData = Array.from({ length: 20 }, (_, i) => ({ x: seed(10, 90), y: seed(50000, 200000), z: seed(5, 50) }));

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
    return (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 240px", gap: 14 }}>
            <div className="card" style={{ padding: 16 }}>
                <p className="section-heading" style={{ fontSize: "0.82rem", marginBottom: 4 }}>Monthly Orders</p>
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
                <p className="section-heading" style={{ fontSize: "0.82rem", marginBottom: 4 }}>Revenue Trend</p>
                <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={revenueTrend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                        <XAxis dataKey="month" tick={{ fill: "var(--text-secondary)", fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: "var(--text-secondary)", fontSize: 10 }} axisLine={false} tickLine={false}
                            tickFormatter={v => `${(v / 1000).toFixed(0)}K`} />
                        <Tooltip contentStyle={TT} formatter={(v: number) => [`₹${(v / 1000).toFixed(0)}K`]} />
                        <Area dataKey="revenue" fill={E} stroke={E} fillOpacity={0.15} strokeWidth={2} name="Revenue" />
                        <Area dataKey="cost" fill={R} stroke={R} fillOpacity={0.10} strokeWidth={2} name="Cost" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
            <div className="card" style={{ padding: 16 }}>
                <p className="section-heading" style={{ fontSize: "0.82rem", marginBottom: 8 }}>Status</p>
                <ResponsiveContainer width="100%" height={160}>
                    <PieChart>
                        <Pie data={orderStatus} dataKey="value" innerRadius={44} outerRadius={72} paddingAngle={3}>
                            {orderStatus.map((d, i) => <Cell key={i} fill={d.color} />)}
                        </Pie>
                        <Tooltip contentStyle={TT} formatter={(v: number) => [`${v}%`]} />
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
                        <Tooltip contentStyle={TT} formatter={(v: number) => [`₹${v.toFixed(1)}M`]} />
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
                        <Tooltip contentStyle={TT} formatter={(v: number) => [`${v}%`]} />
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
                        <Tooltip contentStyle={TT} formatter={(v: number) => [`₹${(v / 1000).toFixed(0)}K`]} />
                        <Line dataKey="revenue" stroke={E} strokeWidth={2} dot={false} name="Revenue" />
                        <Line dataKey="cost" stroke={R} strokeWidth={2} dot={false} name="Cost" />
                    </LineChart>
                </ResponsiveContainer>
            </div>
            <div className="card" style={{ padding: 16 }}>
                <p className="section-heading" style={{ fontSize: "0.82rem", marginBottom: 14 }}>Summary</p>
                {[
                    { label: "Total Revenue", value: "₹224M", c: E },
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
                    <thead><tr><th>Material</th><th>Stock</th><th>Reorder</th><th>Status</th></tr></thead>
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
                        <Tooltip contentStyle={TT} formatter={(v: number, name: string) => [name === "y" ? `₹${(v / 1000).toFixed(0)}K` : v]} />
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
function MetCard({ label, value, trend, up, Icon, accent }: {
    label: string; value: string | number; trend: string;
    up: boolean; Icon: React.ElementType; accent: string;
}) {
    return (
        <div className="metric-card" style={{ position: "relative" }}>
            {/* Top glow bar */}
            <div style={{
                position: "absolute", top: 0, left: "15%", right: "15%", height: "1px",
                background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
                boxShadow: `0 0 8px ${accent}`
            }} />
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14 }}>
                <div style={{
                    width: 38, height: 38, borderRadius: "var(--radius-md)",
                    background: accent + "18", display: "flex", alignItems: "center", justifyContent: "center", color: accent
                }}>
                    <Icon size={18} />
                </div>
                <span style={{ fontSize: "0.72rem", fontWeight: 700, color: up ? E : R, display: "flex", alignItems: "center", gap: 3 }}>
                    {up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    {trend}
                </span>
            </div>
            <div className="metric-label">{label}</div>
            <div className="metric-value" style={{ color: accent }}>
                {typeof value === "number" ? value.toLocaleString() : value}
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════
export default function DashboardOverview() {
    const { theme } = useTheme();
    const [activeTab, setActiveTab] = useState<Tab>("sales");
    const [tabIdx, setTabIdx] = useState(0);
    const [progress, setProgress] = useState(0);
    const [paused, setPaused] = useState(false);
    const [overview, setOverview] = useState<OverviewResponse | null>(null);
    const [timeStr, setTimeStr] = useState(new Date().toLocaleTimeString());

    // Clock
    useEffect(() => {
        const t = setInterval(() => setTimeStr(new Date().toLocaleTimeString()), 1000);
        return () => clearInterval(t);
    }, []);

    // Load DB stats
    useEffect(() => { fetchOverview().then(setOverview).catch(() => { }); }, []);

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
        const pi = setInterval(() => setProgress(p => { if (p >= 100) return 0; return p + step; }), 100);
        const ti = setTimeout(advance, CYCLE_MS);
        return () => { clearInterval(pi); clearTimeout(ti); };
    }, [paused, tabIdx, advance]);

    const metrics = [
        { label: "Total Sales Orders", value: overview?.total_rows ?? 45231, trend: "+12.4%", up: true, Icon: ShoppingCart, accent: E },
        { label: "Total Revenue", value: "₹224M", trend: "+8.1%", up: true, Icon: DollarSign, accent: C },
        { label: "Active Customers", value: 1842, trend: "+3.2%", up: true, Icon: Users, accent: A },
        { label: "Open POs", value: 318, trend: "-5.1%", up: false, Icon: Package, accent: R },
    ];

    const ChartContent = CHARTS[activeTab];

    return (
        <div style={{ position: "relative" }}>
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
                    {/* Subtle content overlay */}
                    <div style={{
                        position: "absolute", inset: 0,
                        background: "rgba(240,242,255,0.5)",
                        backdropFilter: "blur(2px)",
                        pointerEvents: "none",
                    }} />
                </div>
            )}

            {/* ── Main content ──────────────────────────────── */}
            <div style={{ position: "relative", zIndex: 1 }}>
                {/* Welcome + live clock */}
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20, flexWrap: "wrap", gap: 10 }}>
                    <div>
                        <h1 style={{ fontFamily: "var(--font-heading)", fontSize: "1.5rem", fontWeight: 800, letterSpacing: "-0.02em", marginBottom: 4 }}>
                            Analytics Dashboard
                        </h1>
                        <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                            Real-time insights from your SAP data
                        </p>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div className="live-dot" />
                        <span style={{ fontFamily: "var(--font-code)", fontSize: "0.82rem", color: "var(--accent-emerald)" }}>{timeStr}</span>
                        <button className="btn-ghost" onClick={() => fetchOverview().then(setOverview).catch(() => { })}>
                            <RefreshCw size={13} />
                        </button>
                    </div>
                </div>

                {/* Metric cards */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 20 }}>
                    {metrics.map(m => <MetCard key={m.label} {...m} />)}
                </div>

                {/* Charts + feed */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 264px", gap: 18, alignItems: "start" }}>
                    {/* Left: tabbed charts */}
                    <div>
                        <div className="card" style={{ overflow: "hidden" }}>
                            {/* Progress bar */}
                            <div className="progress-bar">
                                <div className="progress-fill" style={{ width: `${Math.min(progress, 100)}%` }} />
                            </div>

                            {/* Tab bar */}
                            <div
                                style={{ overflowX: "auto", borderBottom: "1px solid var(--border)", padding: "0 14px", display: "flex", gap: 2 }}
                                onMouseEnter={() => setPaused(true)}
                                onMouseLeave={() => setPaused(false)}
                            >
                                {TABS.map((tab, i) => (
                                    <button
                                        key={tab.key}
                                        className={`tab-item ${activeTab === tab.key ? "active" : ""}`}
                                        onClick={() => { setActiveTab(tab.key); setTabIdx(i); setProgress(0); setPaused(true); setTimeout(() => setPaused(false), 20000); }}
                                        style={{ flexShrink: 0, margin: "6px 0" }}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>

                            {/* Chart content */}
                            <div style={{ padding: 16 }} key={activeTab} className="animate-fade-in">
                                <ChartContent />
                            </div>
                        </div>
                    </div>

                    {/* Right: activity feed */}
                    <div>
                        {/* Quick stats */}
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
                            {[
                                { label: "Queries Today", value: "147", icon: <Zap size={14} />, c: E },
                                { label: "Avg Resp", value: "186ms", icon: <Activity size={14} />, c: C },
                            ].map(s => (
                                <div key={s.label} className="card-p" style={{ padding: 14 }}>
                                    <div style={{ color: s.c, marginBottom: 6 }}>{s.icon}</div>
                                    <div style={{ fontFamily: "var(--font-heading)", fontSize: "1.1rem", fontWeight: 800 }}>{s.value}</div>
                                    <div style={{ fontSize: "0.68rem", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", marginTop: 2 }}>{s.label}</div>
                                </div>
                            ))}
                        </div>

                        {/* Feed */}
                        <div className="card" style={{ overflow: "hidden" }}>
                            <div style={{
                                padding: "12px 14px 8px", borderBottom: "1px solid var(--border)",
                                display: "flex", alignItems: "center", gap: 7
                            }}>
                                <div className="live-dot" />
                                <span style={{ fontWeight: 700, fontSize: "0.82rem" }}>Live Activity</span>
                            </div>
                            <div style={{ maxHeight: 420, overflowY: "auto" }}>
                                {FEED.map((item, i) => (
                                    <div key={i} style={{
                                        display: "flex", gap: 9, padding: "10px 14px",
                                        borderBottom: "1px solid var(--border)",
                                        fontSize: "0.76rem",
                                        animation: `fadeIn 0.3s ease ${i * 0.05}s both`,
                                    }}>
                                        <span style={{ fontSize: "0.88rem", flexShrink: 0 }}>{FICON[item.type as keyof typeof FICON]}</span>
                                        <div style={{ flex: 1 }}>
                                            <p style={{ color: "var(--text-primary)", marginBottom: 2, lineHeight: 1.4 }}>{item.msg}</p>
                                            <p style={{ color: "var(--text-muted)" }}>{item.time} ago</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
