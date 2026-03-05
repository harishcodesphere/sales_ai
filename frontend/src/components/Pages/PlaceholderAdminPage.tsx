import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Activity, Shield, Users, Database, Globe, Key, Settings, Cpu, BrainCircuit, Box, Layers, Zap } from "lucide-react";

interface Props {
    title: string;
    description: string;
    iconName?: string;
}

const ICONS: Record<string, React.FC<any>> = {
    Activity, Shield, Users, Database, Globe, Key, Settings, Cpu, BrainCircuit, Box, Layers, Zap
};

export default function PlaceholderAdminPage({ title, description, iconName = "Cpu" }: Props) {
    const Icon = ICONS[iconName] || ICONS.Cpu;
    const [stats, setStats] = useState([0, 0, 0, 0]);

    useEffect(() => {
        setStats([
            Math.floor(Math.random() * 500) + 100,
            Math.floor(Math.random() * 1000) + 500,
            Math.floor(Math.random() * 50) + 10,
            Math.floor(Math.random() * 100) + 90
        ]);
    }, [title]);

    return (
        <div style={{ padding: "32px", minHeight: "calc(100vh - 80px)", width: "100%" }} className="animate-fade-in">
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 32 }}>
                <div style={{
                    width: 56, height: 56, borderRadius: 16,
                    background: "linear-gradient(135deg, #0083C9, #06b6d4)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    boxShadow: "0 10px 30px rgba(0, 131, 201, 0.3)"
                }}>
                    <Icon size={28} color="#fff" />
                </div>
                <div>
                    <h1 style={{ fontSize: "2rem", fontWeight: 800, color: "var(--text-primary)", letterSpacing: "-0.02em" }}>
                        {title}
                    </h1>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", maxWidth: 600 }}>
                        {description}
                    </p>
                </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 24, marginBottom: 32 }}>
                {[
                    { label: "Active Instances", val: stats[0] },
                    { label: "Total Operations", val: stats[1] + "k" },
                    { label: "Alerts Triggered", val: stats[2], color: "#f59e0b" },
                    { label: "System Health", val: stats[3] + "%", color: "#10b981" }
                ].map((s, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="card glass"
                        style={{ padding: 24 }}
                    >
                        <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>
                            {s.label}
                        </div>
                        <div style={{ fontSize: "2rem", fontWeight: 900, color: s.color || "var(--text-primary)" }}>
                            {s.val}
                        </div>
                    </motion.div>
                ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 24 }}>
                <div className="card glass" style={{ padding: 32, minHeight: 400, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
                    <Activity size={48} color="var(--text-muted)" style={{ opacity: 0.2, marginBottom: 16 }} />
                    <h3 style={{ fontSize: "1.2rem", color: "var(--text-secondary)", fontWeight: 700 }}>Telemetry Stream Online</h3>
                    <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginTop: 8 }}>Live data visualization would appear here.</p>
                </div>
                <div className="card glass" style={{ padding: 32, minHeight: 400, display: "flex", flexDirection: "column" }}>
                    <h3 style={{ fontSize: "1.1rem", color: "var(--text-primary)", fontWeight: 700, marginBottom: 20 }}>Recent Activity</h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1 }}>
                        {[1, 2, 3, 4, 5].map(j => (
                            <div key={j} style={{ display: "flex", alignItems: "center", gap: 12, paddingBottom: 16, borderBottom: j < 5 ? "1px solid var(--border)" : "none" }}>
                                <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#06b6d4" }} />
                                <div>
                                    <div style={{ fontSize: "0.85rem", color: "var(--text-primary)", fontWeight: 500 }}>System component {j} updated</div>
                                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{j * 12} mins ago</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
