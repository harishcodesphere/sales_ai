
import { Search, Filter, ShieldAlert, User, } from "lucide-react";

export default function AuditLogs() {
    const logs = [
        { time: "2026-03-05 10:15:22", user: "devuser", action: "Changed Prompt Settings", resource: "System Prompts", ip: "192.168.1.100", severity: "medium" },
        { time: "2026-03-05 09:44:11", user: "admin", action: "Generated API Key", resource: "Auth Module", ip: "10.0.0.5", severity: "high" },
        { time: "2026-03-05 08:20:05", user: "user1", action: "Executed SQL Query", resource: "Sales DB", ip: "192.168.1.105", severity: "low" },
        { time: "2026-03-04 22:10:00", user: "system", action: "Backup Completed", resource: "PostgreSQL", ip: "localhost", severity: "low" },
        { time: "2026-03-04 18:05:33", user: "admin", action: "Failed Login Attempt", resource: "Auth Module", ip: "45.132.x.x", severity: "critical" },
    ];

    const getIcon = (sev: string) => {
        switch (sev) {
            case "critical": return <ShieldAlert size={16} color="var(--accent-red)" />;
            case "high": return <Filter size={16} color="var(--accent-orange)" />;
            default: return <User size={16} color="var(--text-muted)" />;
        }
    };

    return (
        <div style={{ padding: 24, animation: "fadeIn 0.3s" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div>
                    <h1 style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>Audit Logs</h1>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Immutable, compliant log of all administrative and system actions.</p>
                </div>
                <div style={{ display: "flex", gap: 12 }}>
                    <div style={{ position: "relative" }}>
                        <Search size={16} style={{ position: "absolute", left: 12, top: 10, color: "var(--text-muted)" }} />
                        <input type="text" placeholder="Search logs..." className="input" style={{ paddingLeft: 36, width: 250 }} />
                    </div>
                    <button className="btn-ghost" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <Filter size={16} /> Filter
                    </button>
                </div>
            </div>

            <div className="card" style={{ padding: 0, overflow: "hidden" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                        <tr style={{ background: "var(--bg-secondary)", borderBottom: "1px solid var(--border-color)", textAlign: "left" }}>
                            <th style={{ padding: "14px 16px", color: "var(--text-secondary)", fontSize: "0.8rem", textTransform: "uppercase" }}>Timestamp</th>
                            <th style={{ padding: "14px 16px", color: "var(--text-secondary)", fontSize: "0.8rem", textTransform: "uppercase" }}>User</th>
                            <th style={{ padding: "14px 16px", color: "var(--text-secondary)", fontSize: "0.8rem", textTransform: "uppercase" }}>Action</th>
                            <th style={{ padding: "14px 16px", color: "var(--text-secondary)", fontSize: "0.8rem", textTransform: "uppercase" }}>Resource</th>
                            <th style={{ padding: "14px 16px", color: "var(--text-secondary)", fontSize: "0.8rem", textTransform: "uppercase" }}>IP Addr</th>
                        </tr>
                    </thead>
                    <tbody>
                        {logs.map((log, i) => (
                            <tr key={i} style={{ borderBottom: "1px solid var(--border-color)", background: "var(--bg-primary)" }}>
                                <td style={{ padding: "14px 16px", fontSize: "0.85rem", color: "var(--text-muted)", fontFamily: "monospace" }}>{log.time}</td>
                                <td style={{ padding: "14px 16px", fontSize: "0.9rem", fontWeight: 600, color: "var(--text-primary)" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                        {getIcon(log.severity)} {log.user}
                                    </div>
                                </td>
                                <td style={{ padding: "14px 16px", fontSize: "0.9rem", color: "var(--text-secondary)" }}>{log.action}</td>
                                <td style={{ padding: "14px 16px", fontSize: "0.85rem", color: "var(--text-muted)" }}>{log.resource}</td>
                                <td style={{ padding: "14px 16px", fontSize: "0.85rem", color: "var(--text-muted)", fontFamily: "monospace" }}>{log.ip}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <div style={{ padding: "16px", borderTop: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>Showing 5 of 1,204 logs</span>
                    <div style={{ display: "flex", gap: 8 }}>
                        <button className="btn-ghost" style={{ padding: "6px 12px", fontSize: "0.85rem" }}>Previous</button>
                        <button className="btn-ghost" style={{ padding: "6px 12px", fontSize: "0.85rem" }}>Next</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
