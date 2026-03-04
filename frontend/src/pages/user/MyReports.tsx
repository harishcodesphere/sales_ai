/* ═══════════════════════════════════════════════════
   MyReports — saved query results and report cards
   ═══════════════════════════════════════════════════ */

import { useState } from "react";
import { FileText, TrendingUp, Download, Eye, Clock, Star, StarOff } from "lucide-react";
import {
    BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

interface Report {
    id: number;
    title: string;
    query: string;
    description: string;
    type: "bar" | "line" | "pie" | "table";
    rows: number;
    createdAt: string;
    starred: boolean;
    tag: string;
}

const INITIAL: Report[] = [
    { id: 1, title: "Top 10 Customers by Revenue", query: "SELECT ...", description: "Ranked list of top customers by net order value over the last 12 months.", type: "bar", rows: 10, createdAt: "2024-12-01", starred: true, tag: "Customer" },
    { id: 2, title: "Monthly Order Volume Trend", query: "SELECT ...", description: "Month-by-month breakdown of total orders placed across all channels.", type: "line", rows: 12, createdAt: "2024-12-03", starred: false, tag: "Orders" },
    { id: 3, title: "Order Status Distribution", query: "SELECT ...", description: "Pie chart showing the distribution of orders by status.", type: "pie", rows: 5, createdAt: "2024-12-04", starred: true, tag: "Orders" },
    { id: 4, title: "Material Type Breakdown", query: "SELECT ...", description: "Count of materials grouped by type (FERT, HALB, ROH, etc.).", type: "bar", rows: 8, createdAt: "2024-12-08", starred: false, tag: "Materials" },
    { id: 5, title: "Revenue vs Cost Analysis", query: "SELECT ...", description: "Side-by-side monthly comparison of revenue and cost of goods.", type: "line", rows: 12, createdAt: "2024-12-10", starred: false, tag: "Financial" },
    { id: 6, title: "Vendor Purchase Order Summary", query: "SELECT ...", description: "Top vendors by total PO value, with on-time delivery rates.", type: "table", rows: 20, createdAt: "2024-12-11", starred: true, tag: "Vendor" },
];

const TT = { background: "#0d0d14", border: "1px solid #2e2e50", borderRadius: 10, fontSize: "0.76rem", color: "#f0f0ff" };
const E = "#10b981", C = "#06b6d4", A = "#f59e0b", R = "#f43f5e";

const PIE_COLORS = [E, C, A, R, "#7c3aed"];

const TAGS = ["All", ...Array.from(new Set(INITIAL.map(r => r.tag)))];

function MiniChart({ type }: { type: "bar" | "line" | "pie" | "table" }) {
    const data = [
        { x: "Jan", v: 42 }, { x: "Feb", v: 61 }, { x: "Mar", v: 55 }, { x: "Apr", v: 72 },
        { x: "May", v: 83 }, { x: "Jun", v: 68 },
    ];
    const pie = [{ name: "A", value: 45 }, { name: "B", value: 30 }, { name: "C", value: 25 }];

    if (type === "bar") return (
        <ResponsiveContainer width="100%" height={120}>
            <BarChart data={data}>
                <Bar dataKey="v" fill={E} radius={[3, 3, 0, 0]} />
                <Tooltip contentStyle={TT} />
            </BarChart>
        </ResponsiveContainer>
    );
    if (type === "line") return (
        <ResponsiveContainer width="100%" height={120}>
            <LineChart data={data}>
                <Line dataKey="v" stroke={C} strokeWidth={2} dot={false} />
                <Tooltip contentStyle={TT} />
            </LineChart>
        </ResponsiveContainer>
    );
    if (type === "pie") return (
        <ResponsiveContainer width="100%" height={120}>
            <PieChart>
                <Pie data={pie} dataKey="value" innerRadius={25} outerRadius={50} paddingAngle={3}>
                    {pie.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={TT} />
            </PieChart>
        </ResponsiveContainer>
    );
    // table preview
    return (
        <div style={{ padding: "8px 0", fontSize: "0.72rem", color: "var(--text-muted)" }}>
            <div style={{ display: "flex", gap: 6, borderBottom: "1px solid var(--border)", paddingBottom: 4, marginBottom: 4, color: "var(--accent-cyan)", fontWeight: 700 }}>
                <span style={{ flex: 1 }}>COLUMN A</span><span style={{ flex: 1 }}>COLUMN B</span><span>VALUE</span>
            </div>
            {[["Row 1", "Data A", 42], ["Row 2", "Data B", 67], ["Row 3", "Data C", 55]].map((r, i) => (
                <div key={i} style={{ display: "flex", gap: 6, marginBottom: 3 }}>
                    <span style={{ flex: 1, color: "var(--text-primary)" }}>{r[0]}</span>
                    <span style={{ flex: 1 }}>{r[1]}</span>
                    <span style={{ color: E }}>{r[2]}</span>
                </div>
            ))}
        </div>
    );
}

export default function MyReports() {
    const [reports, setReports] = useState<Report[]>(INITIAL);
    const [tag, setTag] = useState("All");
    const [search, setSearch] = useState("");
    const [preview, setPreview] = useState<number | null>(null);

    const toggleStar = (id: number) =>
        setReports(prev => prev.map(r => r.id === id ? { ...r, starred: !r.starred } : r));

    const filtered = reports.filter(r =>
        (tag === "All" || r.tag === tag) &&
        r.title.toLowerCase().includes(search.toLowerCase())
    );
    const starred = filtered.filter(r => r.starred);
    const rest = filtered.filter(r => !r.starred);

    return (
        <div>
            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 22, flexWrap: "wrap" }}>
                <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
                    <FileText size={14} style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", pointerEvents: "none" }} />
                    <input className="input" style={{ paddingLeft: 34 }} placeholder="Search reports…"
                        value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <div style={{
                    display: "flex", gap: 2, background: "var(--bg-tertiary)", border: "1px solid var(--border)",
                    borderRadius: "var(--radius-sm)", padding: 3
                }}>
                    {TAGS.map(t => (
                        <button key={t} className={`tab-item ${tag === t ? "active" : ""}`}
                            onClick={() => setTag(t)} style={{ fontSize: "0.75rem", padding: "6px 12px" }}>
                            {t}
                        </button>
                    ))}
                </div>
            </div>

            {/* Starred */}
            {starred.length > 0 && (
                <div style={{ marginBottom: 28 }}>
                    <p style={{
                        fontSize: "0.72rem", fontWeight: 700, color: "var(--accent-amber)", letterSpacing: "0.08em",
                        textTransform: "uppercase", marginBottom: 12, display: "flex", alignItems: "center", gap: 6
                    }}>
                        <Star size={12} fill="currentColor" /> Starred ({starred.length})
                    </p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(290px,1fr))", gap: 14 }}>
                        {starred.map(r => <ReportCard key={r.id} r={r} onStar={toggleStar} onPreview={id => setPreview(id)} />)}
                    </div>
                </div>
            )}

            {/* All */}
            {rest.length > 0 && (
                <div>
                    <p style={{
                        fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", letterSpacing: "0.08em",
                        textTransform: "uppercase", marginBottom: 12
                    }}>
                        All Reports ({rest.length})
                    </p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(290px,1fr))", gap: 14 }}>
                        {rest.map(r => <ReportCard key={r.id} r={r} onStar={toggleStar} onPreview={id => setPreview(id)} />)}
                    </div>
                </div>
            )}

            {filtered.length === 0 && (
                <div className="empty-state">
                    <FileText size={48} />
                    <p>No reports found</p>
                </div>
            )}

            {/* Preview modal */}
            {preview !== null && (() => {
                const r = reports.find(x => x.id === preview)!;
                return (
                    <div className="modal-backdrop" onClick={() => setPreview(null)}>
                        <div className="modal-box" style={{ maxWidth: 560 }} onClick={e => e.stopPropagation()}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                                <h2 style={{ fontFamily: "var(--font-heading)", fontSize: "1rem", fontWeight: 700 }}>{r.title}</h2>
                                <button className="btn-ghost" onClick={() => setPreview(null)} style={{ fontSize: "1rem" }}>✕</button>
                            </div>
                            <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", marginBottom: 16, lineHeight: 1.6 }}>{r.description}</p>
                            <div style={{ marginBottom: 16 }}>
                                <MiniChart type={r.type} />
                            </div>
                            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                                <button className="btn-ghost">
                                    <Download size={14} /> Export CSV
                                </button>
                                <button className="btn-primary">
                                    <TrendingUp size={14} /> Open in Query Studio
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })()}
        </div>
    );
}

function ReportCard({ r, onStar, onPreview }: {
    r: Report; onStar: (id: number) => void; onPreview: (id: number) => void;
}) {
    const TYPE_COLOR = { bar: "var(--accent-emerald)", line: "var(--accent-cyan)", pie: "var(--accent-amber)", table: "var(--accent-violet)", };
    return (
        <div className="card" style={{ padding: 0, overflow: "hidden", transition: "all 0.2s ease" }}
            onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(16,185,129,0.3)"; (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = "var(--border)"; (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)"; }}>
            {/* Mini chart preview */}
            <div style={{ padding: "14px 16px 8px", borderBottom: "1px solid var(--border)", background: "var(--bg-primary)" }}>
                <MiniChart type={r.type} />
            </div>
            <div style={{ padding: 16 }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 8, gap: 8 }}>
                    <h3 style={{ fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: "0.88rem", lineHeight: 1.3 }}>{r.title}</h3>
                    <button style={{ background: "none", border: "none", cursor: "pointer", color: r.starred ? "var(--accent-amber)" : "var(--text-muted)", padding: 2, flexShrink: 0 }}
                        onClick={() => onStar(r.id)}>
                        {r.starred ? <Star size={15} fill="currentColor" /> : <StarOff size={15} />}
                    </button>
                </div>
                <p style={{ fontSize: "0.76rem", color: "var(--text-secondary)", lineHeight: 1.5, marginBottom: 12 }}>
                    {r.description.slice(0, 90)}…
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <span className="badge badge-gray" style={{ fontSize: "0.62rem", color: TYPE_COLOR[r.type] }}>{r.type.toUpperCase()}</span>
                    <span className="badge badge-gray" style={{ fontSize: "0.62rem" }}>{r.tag}</span>
                    <span style={{ display: "flex", alignItems: "center", gap: 3, fontSize: "0.68rem", color: "var(--text-muted)", marginLeft: "auto" }}>
                        <Clock size={10} /> {r.createdAt}
                    </span>
                </div>
                <div style={{ display: "flex", gap: 6, marginTop: 12 }}>
                    <button className="btn-ghost" style={{ flex: 1, justifyContent: "center", fontSize: "0.75rem", padding: "6px" }}
                        onClick={() => onPreview(r.id)}>
                        <Eye size={12} /> Preview
                    </button>
                    <button className="btn-ghost" style={{ flex: 1, justifyContent: "center", fontSize: "0.75rem", padding: "6px" }}>
                        <Download size={12} /> Export
                    </button>
                </div>
            </div>
        </div>
    );
}
