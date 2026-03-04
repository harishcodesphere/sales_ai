/* ═══════════════════════════════════════════════════
   DashboardConfigPage — global layout & behavior
   ═══════════════════════════════════════════════════ */

import { useState } from "react";
import { Settings2, Eye, Shield, Layout, Save } from "lucide-react";

export default function DashboardConfigPage() {
    const [config, setConfig] = useState({
        autoRefresh: true,
        refreshInterval: 30,
        showAnomalies: true,
        defaultView: "Grid",
        strictMode: false
    });

    return (
        <div style={{ maxWidth: 800 }}>
            <div style={{ marginBottom: 24 }}>
                <h2 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: 8 }}>Dashboard Configuration</h2>
                <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Control the global behavior, security parameters, and default views for all users.</p>
            </div>

            <div className="card" style={{ marginBottom: 20 }}>
                <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 10 }}>
                    <Layout size={18} color="var(--accent-primary)" />
                    <span style={{ fontWeight: 700 }}>Layout & View Settings</span>
                </div>
                <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: 20 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                            <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>Default Dashboard Layout</div>
                            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Which view users see by default upon login.</div>
                        </div>
                        <select className="input" style={{ width: 140 }} value={config.defaultView} onChange={e => setConfig({ ...config, defaultView: e.target.value })}>
                            <option>Grid</option>
                            <option>List</option>
                            <option>Compact</option>
                        </select>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                            <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>Auto-Refresh Data</div>
                            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Poll backend periodically for mission-critical SAP updates.</div>
                        </div>
                        <input type="checkbox" checked={config.autoRefresh} onChange={e => setConfig({ ...config, autoRefresh: e.target.checked })}
                            style={{ width: 20, height: 20, cursor: "pointer" }} />
                    </div>
                </div>
            </div>

            <div className="card">
                <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 10 }}>
                    <Shield size={18} color="var(--accent-rose)" />
                    <span style={{ fontWeight: 700 }}>Security & Compliance</span>
                </div>
                <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: 20 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                            <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>Strict Schema Mode</div>
                            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Only allow queries matching pre-validated SAP templates.</div>
                        </div>
                        <input type="checkbox" checked={config.strictMode} onChange={e => setConfig({ ...config, strictMode: e.target.checked })}
                            style={{ width: 20, height: 20, cursor: "pointer" }} />
                    </div>
                </div>
            </div>

            <div style={{ marginTop: 24, display: "flex", justifyContent: "flex-end" }}>
                <button className="btn-primary" style={{ padding: "12px 32px" }}>
                    <Save size={16} /> Save Global Config
                </button>
            </div>
        </div>
    );
}
