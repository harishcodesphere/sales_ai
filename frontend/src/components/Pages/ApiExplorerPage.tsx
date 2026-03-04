/* ═══════════════════════════════════════════════════
   ApiExplorerPage — detailed backend API documentation
   ═══════════════════════════════════════════════════ */

import { useState } from "react";
import { Globe, Shield, Terminal, Copy, CheckCircle, Search } from "lucide-react";

const ENDPOINTS = [
    { method: "POST", path: "/api/chat", desc: "Main AI agent pipeline. Processes natural language, generates SQL, and returns insights.", auth: "User/Admin", params: ["message", "conversation_id", "history"] },
    { method: "POST", path: "/api/sql/execute", desc: "Execute raw SQL against monitored SAP schemas directly.", auth: "Admin/Dev", params: ["sql", "visualization_hint"] },
    { method: "GET", path: "/api/schema", desc: "Fetch metadata for all accessible tables and views in the SAP schema.", auth: "User/Admin" },
    { method: "GET", path: "/api/schema/tables/{name}", desc: "Column metadata + sample rows for a specific table.", auth: "User/Admin" },
    { method: "GET", path: "/api/dashboard/overview", desc: "Aggregated performance and data health metrics for the dashboard.", auth: "Admin/Dev" },
    { method: "GET", path: "/api/suggestions", desc: "Retrieve context-aware query suggestions for the user.", auth: "User/Admin" },
    { method: "GET", path: "/health", desc: "Service and database connection status check.", auth: "Public" },
    { method: "POST", path: "/api/auth/login", desc: "Authenticate user and receive JWT session token.", auth: "Public", params: ["username", "password"] },
];

export default function ApiExplorerPage() {
    const [search, setSearch] = useState("");
    const [copied, setCopied] = useState<string | null>(null);

    const filteredEndpoints = ENDPOINTS.filter(e =>
        e.path.toLowerCase().includes(search.toLowerCase()) ||
        e.desc.toLowerCase().includes(search.toLowerCase())
    );

    const handleCopy = (path: string) => {
        navigator.clipboard.writeText(`http://localhost:8000${path}`);
        setCopied(path);
        setTimeout(() => setCopied(null), 2000);
    };

    return (
        <div style={{ maxWidth: 1000 }}>
            <div style={{ marginBottom: 32, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                        <Terminal size={22} color="var(--accent-primary)" />
                        <h2 style={{ fontSize: "1.6rem", fontWeight: 800 }}>API Infrastructure</h2>
                    </div>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>
                        Technical documentation for T.A.I Sales_AI backend services.
                    </p>
                </div>

                <div style={{ position: "relative" }}>
                    <Search size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-tertiary)" }} />
                    <input
                        className="glass-input"
                        placeholder="Search endpoints..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        style={{ padding: "10px 12px 10px 36px", width: 260, fontSize: "0.85rem" }}
                    />
                </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20, marginBottom: 32 }}>
                <div className="glass-card-static" style={{ padding: 20 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                        <Globe size={18} color="var(--accent-blue)" />
                        <span style={{ fontWeight: 700 }}>Base Environment</span>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                        <code style={{ background: "rgba(0,0,0,0.3)", padding: "6px 10px", borderRadius: 6, fontSize: "0.8rem", color: "var(--accent-blue)", flex: 1 }}>
                            http://localhost:8000
                        </code>
                        <button className="btn-ghost" onClick={() => handleCopy("")}><Copy size={14} /></button>
                    </div>
                </div>
                <div className="glass-card-static" style={{ padding: 20 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                        <Shield size={18} color="var(--accent-green)" />
                        <span style={{ fontWeight: 700 }}>Security Protocol</span>
                    </div>
                    <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.4 }}>
                        Session-based JWT Bearer tokens required for all non-public routes.
                    </p>
                </div>
            </div>

            <div className="glass-card-static" style={{ overflow: "hidden" }}>
                <div style={{ overflowX: "auto" }}>
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Method</th>
                                <th>Endpoint Path</th>
                                <th>Functionality / Purpose</th>
                                <th>Access Level</th>
                                <th style={{ textAlign: "right" }}>Interface</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredEndpoints.map(e => (
                                <tr key={e.path}>
                                    <td>
                                        <span className={`badge ${e.method === "GET" ? "badge-blue" : "badge-purple"}`}
                                            style={{ fontSize: "0.65rem", padding: "4px 8px", width: 45, textAlign: "center", display: "inline-block" }}>
                                            {e.method}
                                        </span>
                                    </td>
                                    <td>
                                        <code style={{ fontSize: "0.85rem", color: "var(--accent-primary)", fontWeight: 600 }}>{e.path}</code>
                                    </td>
                                    <td style={{ fontSize: "0.85rem", color: "var(--text-secondary)", maxWidth: 350 }}>
                                        {e.desc}
                                        {e.params && (
                                            <div style={{ marginTop: 6, display: "flex", gap: 4, flexWrap: "wrap" }}>
                                                {e.params.map(p => <span key={p} style={{ fontSize: "0.65rem", background: "rgba(255,255,255,0.05)", padding: "2px 6px", borderRadius: 4 }}>{p}</span>)}
                                            </div>
                                        )}
                                    </td>
                                    <td>
                                        <span style={{ fontSize: "0.75rem", fontWeight: 600, color: e.auth === "Public" ? "var(--accent-green)" : "var(--text-muted)" }}>
                                            {e.auth}
                                        </span>
                                    </td>
                                    <td style={{ textAlign: "right" }}>
                                        <button className="btn-ghost" onClick={() => handleCopy(e.path)} title="Copy Full URL">
                                            {copied === e.path ? <CheckCircle size={16} color="var(--accent-green)" /> : <Copy size={16} />}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

