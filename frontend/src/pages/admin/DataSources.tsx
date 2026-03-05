
import { Database, Link2, CheckCircle, XCircle, Plus } from "lucide-react";

export default function DataSources() {
    const sources = [
        { name: "Global Sales SAP", type: "PostgreSQL", host: "4.240.80.20", schema: "public", lastSync: "10 mins ago", status: "Connected" },
        { name: "Legacy CRM", type: "MySQL", host: "db-mysql-ny1.company.internal", schema: "crm_v2", lastSync: "1 hour ago", status: "Connected" },
        { name: "Product Catalog", type: "MongoDB", host: "mongo-cluster-eu.aws.com", schema: "catalog", lastSync: "-", status: "Failed" },
    ];

    return (
        <div style={{ padding: 24, animation: "fadeIn 0.3s" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div>
                    <h1 style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>Data Sources</h1>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Manage database connections for RAG and Text-to-SQL.</p>
                </div>
                <button className="btn-primary" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Plus size={16} /> New Connection
                </button>
            </div>

            <div className="card" style={{ padding: 0, overflow: "hidden" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                        <tr style={{ background: "var(--bg-secondary)", borderBottom: "1px solid var(--border-color)", textAlign: "left" }}>
                            <th style={{ padding: "14px 16px", color: "var(--text-secondary)", fontSize: "0.8rem", textTransform: "uppercase" }}>Alias</th>
                            <th style={{ padding: "14px 16px", color: "var(--text-secondary)", fontSize: "0.8rem", textTransform: "uppercase" }}>Type</th>
                            <th style={{ padding: "14px 16px", color: "var(--text-secondary)", fontSize: "0.8rem", textTransform: "uppercase" }}>Host String</th>
                            <th style={{ padding: "14px 16px", color: "var(--text-secondary)", fontSize: "0.8rem", textTransform: "uppercase" }}>Status</th>
                            <th style={{ padding: "14px 16px", textAlign: "right", color: "var(--text-secondary)", fontSize: "0.8rem", textTransform: "uppercase" }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sources.map((src, i) => (
                            <tr key={i} style={{ borderBottom: "1px solid var(--border-color)" }}>
                                <td style={{ padding: "16px", fontSize: "0.95rem", fontWeight: 600, color: "var(--text-primary)" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                        <Database size={16} color="var(--accent-blue)" /> {src.name}
                                    </div>
                                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginLeft: 24, marginTop: 4, fontWeight: 400 }}>schema: {src.schema}</div>
                                </td>
                                <td style={{ padding: "16px", fontSize: "0.85rem", color: "var(--text-secondary)" }}>{src.type}</td>
                                <td style={{ padding: "16px", fontSize: "0.85rem", color: "var(--text-muted)", fontFamily: "monospace" }}>{src.host}</td>
                                <td style={{ padding: "16px", fontSize: "0.9rem" }}>
                                    {src.status === "Connected" ? (
                                        <span style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--accent-green)", fontSize: "0.8rem", fontWeight: 600 }}>
                                            <CheckCircle size={14} /> Connected
                                        </span>
                                    ) : (
                                        <span style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--accent-red)", fontSize: "0.8rem", fontWeight: 600 }}>
                                            <XCircle size={14} /> Connection Failed
                                        </span>
                                    )}
                                </td>
                                <td style={{ padding: "16px", textAlign: "right" }}>
                                    <button className="btn-ghost" style={{ padding: "6px 12px", fontSize: "0.8rem", display: "inline-flex", gap: 6 }}>
                                        <Link2 size={14} /> Test
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
