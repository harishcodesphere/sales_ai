
import { ShieldCheck, ShieldAlert, AlertTriangle, Fingerprint, Lock, Activity } from "lucide-react";

export default function SecurityConsole() {
    return (
        <div style={{ padding: 24, animation: "fadeIn 0.3s" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div>
                    <h1 style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>Security Console</h1>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Global security monitoring, threats, and active alerts.</p>
                </div>
                <button className="btn-ghost" style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--accent-red)" }}>
                    <AlertTriangle size={16} /> Force Lockdown
                </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20, marginBottom: 24 }}>
                <div className="card" style={{ padding: 20, borderTop: "3px solid var(--accent-green)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <h3 style={{ fontSize: "0.9rem", color: "var(--text-muted)", textTransform: "uppercase" }}>System Status</h3>
                        <ShieldCheck size={20} color="var(--accent-green)" />
                    </div>
                    <div style={{ fontSize: "1.8rem", fontWeight: 800, marginTop: 12, color: "var(--text-primary)" }}>Secure</div>
                    <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: 4 }}>No active breaches detected.</p>
                </div>

                <div className="card" style={{ padding: 20, borderTop: "3px solid var(--accent-orange)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <h3 style={{ fontSize: "0.9rem", color: "var(--text-muted)", textTransform: "uppercase" }}>Failed Logins (24h)</h3>
                        <Fingerprint size={20} color="var(--accent-orange)" />
                    </div>
                    <div style={{ fontSize: "1.8rem", fontWeight: 800, marginTop: 12, color: "var(--text-primary)" }}>14</div>
                    <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: 4 }}>From 3 distinct IPs.</p>
                </div>

                <div className="card" style={{ padding: 20, borderTop: "3px solid var(--accent-blue)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <h3 style={{ fontSize: "0.9rem", color: "var(--text-muted)", textTransform: "uppercase" }}>Active Policies</h3>
                        <Lock size={20} color="var(--accent-blue)" />
                    </div>
                    <div style={{ fontSize: "1.8rem", fontWeight: 800, marginTop: 12, color: "var(--text-primary)" }}>8/8</div>
                    <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: 4 }}>All firewall rules enforcing.</p>
                </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 350px", gap: 24 }}>
                <div className="card" style={{ padding: 24 }}>
                    <h2 style={{ fontSize: "1.2rem", fontWeight: 600, marginBottom: 16 }}>Recent Security Events</h2>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        {/* Event 1 */}
                        <div style={{ display: "flex", alignItems: "flex-start", gap: 12, paddingBottom: 16, borderBottom: "1px solid var(--border-color)" }}>
                            <div style={{ background: "rgba(239, 68, 68, 0.1)", padding: 8, borderRadius: 8 }}>
                                <ShieldAlert size={18} color="var(--accent-red)" />
                            </div>
                            <div>
                                <h4 style={{ fontSize: "0.95rem", fontWeight: 600, color: "var(--text-primary)" }}>Suspicious IP Blocked</h4>
                                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: 4 }}>IP 45.132.x.x attempted 5 failed logins to admin account. Auto-blocked for 24h.</p>
                                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 6 }}>12 mins ago</div>
                            </div>
                        </div>

                        {/* Event 2 */}
                        <div style={{ display: "flex", alignItems: "flex-start", gap: 12, paddingBottom: 16, borderBottom: "1px solid var(--border-color)" }}>
                            <div style={{ background: "rgba(245, 158, 11, 0.1)", padding: 8, borderRadius: 8 }}>
                                <Activity size={18} color="var(--accent-orange)" />
                            </div>
                            <div>
                                <h4 style={{ fontSize: "0.95rem", fontWeight: 600, color: "var(--text-primary)" }}>New API Key Generated</h4>
                                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: 4 }}>User 'admin' generated a new API key 'Local Dev Testing'.</p>
                                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 6 }}>2 hours ago</div>
                            </div>
                        </div>

                        {/* Event 3 */}
                        <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                            <div style={{ background: "rgba(16, 185, 129, 0.1)", padding: 8, borderRadius: 8 }}>
                                <ShieldCheck size={18} color="var(--accent-green)" />
                            </div>
                            <div>
                                <h4 style={{ fontSize: "0.95rem", fontWeight: 600, color: "var(--text-primary)" }}>Database Encryption Rotated</h4>
                                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: 4 }}>Automated AES-256 key rotation completed successfully.</p>
                                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 6 }}>1 day ago</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="card" style={{ padding: 24, height: "fit-content" }}>
                    <h2 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: 16 }}>Security Settings</h2>
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                                <label style={{ fontSize: "0.9rem", fontWeight: 500 }}>Require MFA/2FA</label>
                                <input type="checkbox" checked readOnly style={{ accentColor: "var(--accent-blue)" }} />
                            </div>
                            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Enforce two-factor auth for all administrators.</p>
                        </div>
                        <div>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                                <label style={{ fontSize: "0.9rem", fontWeight: 500 }}>Strict Geoblocking</label>
                                <input type="checkbox" checked={false} readOnly style={{ accentColor: "var(--accent-blue)" }} />
                            </div>
                            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Block login attempts from high-risk regions.</p>
                        </div>
                        <div>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                                <label style={{ fontSize: "0.9rem", fontWeight: 500 }}>Session Timeout</label>
                            </div>
                            <select className="input" style={{ width: "100%", padding: "8px" }}>
                                <option>30 Minutes</option>
                                <option selected>1 Hour</option>
                                <option>4 Hours</option>
                            </select>
                        </div>

                        <button className="btn-primary" style={{ width: "100%", marginTop: 8 }}>Save Settings</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
