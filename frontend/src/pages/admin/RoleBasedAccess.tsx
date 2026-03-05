import { useState } from "react";

import { Shield, Plus, ShieldAlert, ShieldCheck } from "lucide-react";

export default function RoleBasedAccess() {
    const [activeTab, setActiveTab] = useState("Admin");

    const roles = [
        { id: "Admin", users: 3, description: "Full system access including security and billing." },
        { id: "Dev", users: 12, description: "Access to development tools, APIs, and schema configurations." },
        { id: "User", users: 145, description: "Standard user access to queries and dashboards." },
    ];

    const permissions = [
        { module: "User Management", admin: true, dev: false, user: false },
        { module: "System Settings", admin: true, dev: false, user: false },
        { module: "Schema & DB", admin: true, dev: true, user: false },
        { module: "Agent Prompts", admin: true, dev: true, user: false },
        { module: "Run Queries", admin: true, dev: true, user: true },
        { module: "View Dashboards", admin: true, dev: true, user: true },
    ];

    return (
        <div style={{ padding: 24, animation: "fadeIn 0.3s" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div>
                    <h1 style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>Role-Based Access</h1>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Configure permissions and access policies across the organization.</p>
                </div>
                <button className="btn-primary" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Plus size={16} /> Create Role
                </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 24, alignItems: "start" }}>
                {/* Roles Sidebar */}
                <div className="card" style={{ padding: 16 }}>
                    <h2 style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: 16 }}>Defined Roles</h2>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {roles.map(r => (
                            <div
                                key={r.id}
                                onClick={() => setActiveTab(r.id)}
                                style={{
                                    padding: "16px",
                                    borderRadius: 12,
                                    cursor: "pointer",
                                    background: activeTab === r.id ? "var(--bg-secondary)" : "transparent",
                                    border: activeTab === r.id ? "1px solid var(--border-color)" : "1px solid transparent",
                                    transition: "all 0.2s"
                                }}
                            >
                                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                                    <span style={{ fontWeight: 600, color: activeTab === r.id ? "var(--accent-blue)" : "var(--text-primary)" }}>
                                        <Shield size={14} style={{ display: "inline", marginRight: 6 }} />
                                        {r.id}
                                    </span>
                                    <span style={{ fontSize: "0.75rem", background: "var(--bg-tertiary)", padding: "2px 8px", borderRadius: 12 }}>
                                        {r.users} users
                                    </span>
                                </div>
                                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", lineHeight: 1.4 }}>
                                    {r.description}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Permissions Table */}
                <div className="card" style={{ padding: 24 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                        {activeTab === "Admin" && <ShieldAlert size={24} color="var(--accent-red)" />}
                        {activeTab !== "Admin" && <ShieldCheck size={24} color="var(--accent-green)" />}
                        <div>
                            <h2 style={{ fontSize: "1.2rem", fontWeight: 600 }}>{activeTab} Permissions</h2>
                            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>Toggle module access for this role below.</p>
                        </div>
                    </div>

                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr style={{ borderBottom: "1px solid var(--border-color)", textAlign: "left" }}>
                                <th style={{ padding: "12px", color: "var(--text-muted)", fontSize: "0.85rem", width: "70%" }}>Module / Action</th>
                                <th style={{ padding: "12px", color: "var(--text-muted)", fontSize: "0.85rem", textAlign: "center" }}>Access</th>
                            </tr>
                        </thead>
                        <tbody>
                            {permissions.map((p, idx) => {
                                const hasAccess = activeTab === "Admin" ? p.admin : activeTab === "Dev" ? p.dev : p.user;
                                return (
                                    <tr key={idx} style={{ borderBottom: "1px solid var(--border-color)" }}>
                                        <td style={{ padding: "16px 12px", fontSize: "0.9rem", color: "var(--text-primary)", fontWeight: 500 }}>
                                            {p.module}
                                        </td>
                                        <td style={{ padding: "16px 12px", textAlign: "center" }}>
                                            <label style={{
                                                position: "relative",
                                                display: "inline-block",
                                                width: "44px",
                                                height: "24px"
                                            }}>
                                                <input
                                                    type="checkbox"
                                                    checked={hasAccess}
                                                    readOnly
                                                    style={{ opacity: 0, width: 0, height: 0 }}
                                                />
                                                <span style={{
                                                    position: "absolute", cursor: "pointer", top: 0, left: 0, right: 0, bottom: 0,
                                                    backgroundColor: hasAccess ? "var(--accent-blue)" : "var(--bg-tertiary)",
                                                    transition: ".4s", borderRadius: 34
                                                }}>
                                                    <span style={{
                                                        position: "absolute", content: '""', height: "18px", width: "18px", left: hasAccess ? "22px" : "3px", bottom: "3px",
                                                        backgroundColor: "white", transition: ".4s", borderRadius: "50%"
                                                    }} />
                                                </span>
                                            </label>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>

                    <div style={{ marginTop: 24, textAlign: "right" }}>
                        <button className="btn-primary">Save Policies</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
