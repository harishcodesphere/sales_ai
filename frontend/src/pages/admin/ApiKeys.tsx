
import { Key, Plus, Trash2, Copy } from "lucide-react";

export default function ApiKeys() {
    const keys = [
        { id: "key_live_9a...", name: "Production API Integration", created: "Feb 15, 2026", lastUsed: "10 mins ago", status: "Active" },
        { id: "key_test_2b...", name: "Local Dev Testing", created: "Jan 10, 2026", lastUsed: "3 days ago", status: "Active" },
        { id: "key_live_3c...", name: "Legacy Dashboard Sync", created: "Nov 01, 2025", lastUsed: "1 month ago", status: "Revoked" },
    ];

    return (
        <div style={{ padding: 24, animation: "fadeIn 0.3s" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div>
                    <h1 style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>API Keys</h1>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Manage programmatic access tokens for external integrations.</p>
                </div>
                <button className="btn-primary" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Plus size={16} /> Generate API Key
                </button>
            </div>

            <div className="card" style={{ padding: 24 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24, paddingBottom: 16, borderBottom: "1px solid var(--border-color)" }}>
                    <Key size={24} color="var(--accent-blue)" />
                    <div>
                        <h2 style={{ fontSize: "1.1rem", fontWeight: 600 }}>Active Tokens</h2>
                        <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>Be careful, these tokens provide direct access to your AI environment.</p>
                    </div>
                </div>

                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                        <tr style={{ borderBottom: "1px solid var(--border-color)", textAlign: "left" }}>
                            <th style={{ padding: "12px", color: "var(--text-muted)", fontSize: "0.85rem" }}>Key Name</th>
                            <th style={{ padding: "12px", color: "var(--text-muted)", fontSize: "0.85rem" }}>Token Preview</th>
                            <th style={{ padding: "12px", color: "var(--text-muted)", fontSize: "0.85rem" }}>Created On</th>
                            <th style={{ padding: "12px", color: "var(--text-muted)", fontSize: "0.85rem" }}>Last Used</th>
                            <th style={{ padding: "12px", color: "var(--text-muted)", fontSize: "0.85rem", textAlign: "right" }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {keys.map((k, i) => (
                            <tr key={i} style={{ borderBottom: "1px solid var(--border-color)" }}>
                                <td style={{ padding: "16px 12px", fontSize: "0.9rem", fontWeight: 600, color: "var(--text-primary)" }}>{k.name}</td>
                                <td style={{ padding: "16px 12px" }}>
                                    <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "var(--bg-secondary)", padding: "4px 8px", borderRadius: 6, fontFamily: "monospace", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                                        *********
                                        <Copy size={13} style={{ cursor: "pointer", color: "var(--text-muted)" }} />
                                    </div>
                                </td>
                                <td style={{ padding: "16px 12px", fontSize: "0.85rem", color: "var(--text-muted)" }}>{k.created}</td>
                                <td style={{ padding: "16px 12px", fontSize: "0.85rem", color: "var(--text-muted)" }}>{k.lastUsed}</td>
                                <td style={{ padding: "16px 12px", textAlign: "right" }}>
                                    {k.status === "Active" ? (
                                        <button className="btn-ghost" style={{ padding: "6px", color: "var(--accent-red)" }} title="Revoke Key">
                                            <Trash2 size={16} />
                                        </button>
                                    ) : (
                                        <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontStyle: "italic" }}>Revoked</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
