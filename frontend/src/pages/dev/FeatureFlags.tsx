/* ═══════════════════════════════════════════════════
   FeatureFlags — toggle runtime feature switches
   ═══════════════════════════════════════════════════ */

import { useState } from "react";

interface Flag {
    id: string;
    name: string;
    description: string;
    enabled: boolean;
    category: string;
    risk: "low" | "medium" | "high";
}

const INITIAL_FLAGS: Flag[] = [
    { id: "ai_sql", name: "AI SQL Generation", description: "Allow PydanticAI to generate SQL from natural language prompts.", enabled: true, category: "AI", risk: "medium" },
    { id: "sql_repair", name: "Auto SQL Repair", description: "Attempt to repair failed SQL queries automatically before returning an error.", enabled: true, category: "AI", risk: "low" },
    { id: "streaming", name: "Streaming Responses", description: "Stream AI responses word-by-word for better UX on long answers.", enabled: false, category: "UI", risk: "low" },
    { id: "admin_console", name: "Admin Console", description: "Enable the admin console for super-admin users.", enabled: true, category: "Admin", risk: "high" },
    { id: "query_cost", name: "Query Cost Estimation", description: "Show estimated execution cost before running queries.", enabled: false, category: "SQL", risk: "low" },
    { id: "dark_mode", name: "Dark Mode Toggle", description: "Allow users to switch between dark and light themes.", enabled: true, category: "UI", risk: "low" },
    { id: "data_export", name: "Data Export (CSV/JSON)", description: "Enable export of query results to CSV and JSON formats.", enabled: false, category: "Data", risk: "medium" },
    { id: "compare_mode", name: "Query Compare Mode", description: "Allow side-by-side comparison of two query results.", enabled: false, category: "SQL", risk: "low" },
    { id: "observability", name: "Logfire Observability", description: "Send traces and metrics to Logfire for monitoring.", enabled: true, category: "DevOps", risk: "low" },
    { id: "onboarding", name: "Onboarding Tour", description: "Show guided onboarding tour for new users.", enabled: true, category: "UI", risk: "low" },
];

const RISK_COLORS = {
    low: "badge-green",
    medium: "badge-amber",
    high: "badge-red",
};

const CATEGORIES = Array.from(new Set(INITIAL_FLAGS.map(f => f.category)));

export default function FeatureFlags() {
    const [flags, setFlags] = useState<Flag[]>(INITIAL_FLAGS);
    const [category, setCategory] = useState("All");

    const toggle = (id: string) => {
        setFlags(prev => prev.map(f => f.id === id ? { ...f, enabled: !f.enabled } : f));
    };

    const filtered = category === "All" ? flags : flags.filter(f => f.category === category);
    const enabledCount = flags.filter(f => f.enabled).length;

    return (
        <div>
            {/* Summary */}
            <div style={{ display: "flex", gap: 14, marginBottom: 20 }}>
                {[
                    { label: "Total Flags", value: flags.length, color: "var(--text-primary)" },
                    { label: "Enabled", value: enabledCount, color: "var(--accent-green)" },
                    { label: "Disabled", value: flags.length - enabledCount, color: "var(--text-muted)" },
                ].map(s => (
                    <div key={s.label} className="card-p" style={{ flex: 1 }}>
                        <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", marginBottom: 4 }}>{s.label}</div>
                        <div style={{ fontFamily: "var(--font-heading)", fontSize: "1.8rem", fontWeight: 800, color: s.color }}>{s.value}</div>
                    </div>
                ))}
                <div style={{ flex: 2 }} />
            </div>

            {/* Category filter */}
            <div className="tab-bar" style={{ marginBottom: 16, width: "fit-content" }}>
                {["All", ...CATEGORIES].map(cat => (
                    <button key={cat} className={`tab-item ${category === cat ? "active" : ""}`}
                        onClick={() => setCategory(cat)}>
                        {cat}
                    </button>
                ))}
            </div>

            {/* Flags list */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {filtered.map(flag => (
                    <div
                        key={flag.id}
                        className="card"
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 16,
                            padding: "16px 20px",
                            borderLeft: `3px solid ${flag.enabled ? "var(--accent-green)" : "var(--border)"}`,
                            transition: "border-color 0.2s ease",
                        }}
                    >
                        <div style={{ flex: 1 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                                <span style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--text-primary)" }}>
                                    {flag.name}
                                </span>
                                <span className={`badge ${RISK_COLORS[flag.risk]}`}>
                                    {flag.risk} risk
                                </span>
                                <span className="badge badge-gray" style={{ fontSize: "0.65rem" }}>
                                    {flag.category}
                                </span>
                            </div>
                            <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                                {flag.description}
                            </p>
                            <code style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontFamily: "var(--font-code)" }}>
                                FLAG_ID: {flag.id}
                            </code>
                        </div>
                        <label className="toggle">
                            <input type="checkbox" checked={flag.enabled} onChange={() => toggle(flag.id)} />
                            <span className="toggle-slider" />
                        </label>
                    </div>
                ))}
            </div>
        </div>
    );
}
