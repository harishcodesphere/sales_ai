
import { Activity, Users, Database, Zap, TrendingUp, TrendingDown } from "lucide-react";

export default function UsageAnalytics() {
    return (
        <div style={{ padding: 24, animation: "fadeIn 0.3s" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div>
                    <h1 style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>Usage Analytics</h1>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Track platform adoption, token consumption, and compute costs.</p>
                </div>
                <select className="input" style={{ padding: "8px 16px", borderRadius: 8 }}>
                    <option>Last 7 Days</option>
                    <option>Last 30 Days</option>
                    <option>This Year</option>
                </select>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20, marginBottom: 32 }}>
                {/* Metric 1 */}
                <div className="card" style={{ padding: 20 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                        <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase" }}>Total Queries</span>
                        <Activity size={18} color="var(--accent-blue)" />
                    </div>
                    <div style={{ fontSize: "2rem", fontWeight: 700, color: "var(--text-primary)" }}>42,851</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.8rem", color: "var(--accent-green)", marginTop: 8 }}>
                        <TrendingUp size={14} /> +12.5% this week
                    </div>
                </div>

                {/* Metric 2 */}
                <div className="card" style={{ padding: 20 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                        <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase" }}>Active Users</span>
                        <Users size={18} color="var(--accent-orange)" />
                    </div>
                    <div style={{ fontSize: "2rem", fontWeight: 700, color: "var(--text-primary)" }}>1,204</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.8rem", color: "var(--accent-green)", marginTop: 8 }}>
                        <TrendingUp size={14} /> +3.2% this week
                    </div>
                </div>

                {/* Metric 3 */}
                <div className="card" style={{ padding: 20 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                        <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase" }}>Tokens Used</span>
                        <Database size={18} color="var(--accent-green)" />
                    </div>
                    <div style={{ fontSize: "2rem", fontWeight: 700, color: "var(--text-primary)" }}>14.2M</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.8rem", color: "var(--accent-red)", marginTop: 8 }}>
                        <TrendingDown size={14} /> Cost spike warning
                    </div>
                </div>

                {/* Metric 4 */}
                <div className="card" style={{ padding: 20 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                        <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase" }}>Avg Latency</span>
                        <Zap size={18} color="var(--accent-red)" />
                    </div>
                    <div style={{ fontSize: "2rem", fontWeight: 700, color: "var(--text-primary)" }}>1.4s</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.8rem", color: "var(--text-muted)", marginTop: 8 }}>
                        Stable last 24h
                    </div>
                </div>
            </div>

            <div className="card" style={{ padding: 24, minHeight: 400, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ textAlign: "center", color: "var(--text-muted)" }}>
                    {/* Placeholder for chart */}
                    <Activity size={48} style={{ opacity: 0.2, marginBottom: 16, marginInline: "auto" }} />
                    <p>Detailed timeline charts rendering.</p>
                </div>
            </div>
        </div>
    );
}
