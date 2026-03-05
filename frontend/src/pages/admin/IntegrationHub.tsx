import { useState } from "react";

import { Plus, Link2, ExternalLink } from "lucide-react";

export default function IntegrationHub() {
    const [active, setActive] = useState("all");

    const apps = [
        { name: "Slack", description: "Send alerts to channels", category: "alerts", status: "Connected", icon: "💬" },
        { name: "Salesforce", description: "CRM data syncing", category: "data", status: "Connected", icon: "☁️" },
        { name: "Zendesk", description: "Support ticket ingestion", category: "data", status: "Available", icon: "🎧" },
        { name: "PagerDuty", description: "Incident management", category: "alerts", status: "Available", icon: "🚨" },
    ];

    const filtered = active === "all" ? apps : apps.filter(a => a.category === active);

    return (
        <div style={{ padding: 24, animation: "fadeIn 0.3s" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div>
                    <h1 style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>Integration Hub</h1>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Connect third-party apps, data sources, and services.</p>
                </div>
                <button className="btn-primary" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Plus size={16} /> Add Custom Webhook
                </button>
            </div>

            <div style={{ display: "flex", gap: 12, marginBottom: 24, borderBottom: "1px solid var(--border-color)", paddingBottom: 16 }}>
                <button onClick={() => setActive("all")} className={active === "all" ? "btn-primary" : "btn-ghost"} style={{ padding: "6px 16px", borderRadius: 20 }}>All Apps</button>
                <button onClick={() => setActive("data")} className={active === "data" ? "btn-primary" : "btn-ghost"} style={{ padding: "6px 16px", borderRadius: 20 }}>Data Sources</button>
                <button onClick={() => setActive("alerts")} className={active === "alerts" ? "btn-primary" : "btn-ghost"} style={{ padding: "6px 16px", borderRadius: 20 }}>Alerts & Comms</button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
                {filtered.map((app, i) => (
                    <div key={i} className="card" style={{ padding: 24, display: "flex", flexDirection: "column" }}>
                        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
                            <div style={{ fontSize: "2rem", background: "var(--bg-secondary)", width: 48, height: 48, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 12 }}>
                                {app.icon}
                            </div>
                            <span style={{
                                fontSize: "0.75rem", fontWeight: 600, padding: "4px 8px", borderRadius: 12,
                                background: app.status === "Connected" ? "rgba(16, 185, 129, 0.15)" : "var(--bg-tertiary)",
                                color: app.status === "Connected" ? "var(--accent-green)" : "var(--text-muted)"
                            }}>
                                {app.status}
                            </span>
                        </div>

                        <h3 style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--text-primary)" }}>{app.name}</h3>
                        <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: 6, flex: 1 }}>{app.description}</p>

                        <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid var(--border-color)", display: "flex", gap: 12 }}>
                            {app.status === "Connected" ? (
                                <>
                                    <button className="btn-ghost" style={{ flex: 1, color: "var(--text-muted)", fontSize: "0.85rem" }}><ExternalLink size={14} style={{ marginRight: 6 }} /> Manage</button>
                                    <button className="btn-ghost" style={{ flex: 1, color: "var(--accent-red)", fontSize: "0.85rem" }}>Disconnect</button>
                                </>
                            ) : (
                                <button className="btn-primary" style={{ width: "100%", background: "var(--bg-tertiary)", color: "var(--text-primary)", border: "1px solid var(--border-color)", fontSize: "0.85rem" }}>
                                    <Link2 size={14} style={{ marginRight: 6 }} /> Connect
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
