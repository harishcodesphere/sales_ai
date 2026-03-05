import { BellRing, Mail, MessageSquare, Plus, Save } from "lucide-react";

export default function NotificationCenter() {
    const routes = [
        { event: "System Errors", slack: true, email: true, inApp: true },
        { event: "New User Signups", slack: true, email: false, inApp: true },
        { billing: "Billing Alerts", slack: false, email: true, inApp: true },
        { security: "Security Threats", slack: true, email: true, inApp: true, highPriority: true },
    ];

    return (
        <div style={{ padding: 24, animation: "fadeIn 0.3s" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div>
                    <h1 style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>Notification Center</h1>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Manage global alerts, routing, and subscription preferences.</p>
                </div>
                <button className="btn-primary" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Save size={16} /> Save Changes
                </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 400px", gap: 24 }}>
                <div className="card" style={{ padding: 24 }}>
                    <h2 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: 20 }}>Routing Rules</h2>
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr style={{ borderBottom: "1px solid var(--border-color)", textAlign: "left" }}>
                                <th style={{ padding: "12px", color: "var(--text-muted)", fontSize: "0.85rem" }}>Event Category</th>
                                <th style={{ padding: "12px", textAlign: "center", color: "var(--text-muted)", fontSize: "0.85rem" }}><MessageSquare size={16} style={{ margin: "0 auto" }} /> Slack</th>
                                <th style={{ padding: "12px", textAlign: "center", color: "var(--text-muted)", fontSize: "0.85rem" }}><Mail size={16} style={{ margin: "0 auto" }} /> Email</th>
                                <th style={{ padding: "12px", textAlign: "center", color: "var(--text-muted)", fontSize: "0.85rem" }}><BellRing size={16} style={{ margin: "0 auto" }} /> In-App</th>
                            </tr>
                        </thead>
                        <tbody>
                            {routes.map((r, i) => (
                                <tr key={i} style={{ borderBottom: "1px solid var(--border-color)" }}>
                                    <td style={{
                                        padding: "16px 12px",
                                        fontSize: "0.95rem",
                                        fontWeight: r.highPriority ? 700 : 500,
                                        color: r.highPriority ? "var(--accent-red)" : "var(--text-primary)"
                                    }}>
                                        {r.event || r.billing || r.security}
                                    </td>
                                    <td style={{ padding: "16px 12px", textAlign: "center" }}>
                                        <input type="checkbox" checked={r.slack} readOnly style={{ accentColor: "var(--accent-blue)", transform: "scale(1.2)" }} />
                                    </td>
                                    <td style={{ padding: "16px 12px", textAlign: "center" }}>
                                        <input type="checkbox" checked={r.email} readOnly style={{ accentColor: "var(--accent-blue)", transform: "scale(1.2)" }} />
                                    </td>
                                    <td style={{ padding: "16px 12px", textAlign: "center" }}>
                                        <input type="checkbox" checked={r.inApp} readOnly style={{ accentColor: "var(--accent-blue)", transform: "scale(1.2)" }} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <button className="btn-ghost" style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 8, fontSize: "0.85rem", color: "var(--accent-blue)" }}>
                        <Plus size={14} /> Add Notification Rule
                    </button>
                </div>

                <div className="card" style={{ padding: 24, height: "fit-content" }}>
                    <h2 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: 20 }}>Email Settings</h2>

                    <div style={{ marginBottom: 20 }}>
                        <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-muted)", marginBottom: 8, display: "block" }}>Admin Email List (Comma separated)</label>
                        <textarea
                            className="input"
                            defaultValue="admin@tai.ai, security@tai.ai"
                            style={{ width: "100%", padding: 12, resize: "none", height: "80px", color: "var(--text-primary)" }}
                        />
                    </div>

                    <div>
                        <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-muted)", marginBottom: 8, display: "block" }}>Sendgrid API Key</label>
                        <input
                            type="password"
                            className="input"
                            defaultValue="SG.xxxxxxx..."
                            style={{ width: "100%", padding: 12, color: "var(--text-primary)" }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
