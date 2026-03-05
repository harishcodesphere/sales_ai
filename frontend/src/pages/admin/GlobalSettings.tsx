
import { Save, Globe, Loader } from "lucide-react";

export default function GlobalSettings() {
    return (
        <div style={{ padding: 24, animation: "fadeIn 0.3s" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div>
                    <h1 style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>Global Settings</h1>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Core system configuration, environment variables, and platform defaults.</p>
                </div>
                <button className="btn-primary" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Save size={16} /> Save Deploy Status
                </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
                <div className="card" style={{ padding: 24 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20, borderBottom: "1px solid var(--border-color)", paddingBottom: 16 }}>
                        <Globe size={20} color="var(--accent-blue)" />
                        <h2 style={{ fontSize: "1.1rem", fontWeight: 600 }}>Instance Metadata</h2>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <label style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: 6, display: "block" }}>Platform Name</label>
                            <input type="text" className="input" defaultValue="TAI Enterprise Platform" style={{ width: "100%" }} />
                        </div>

                        <div>
                            <label style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: 6, display: "block" }}>Support URL / Helpdesk</label>
                            <input type="text" className="input" defaultValue="https://support.tai.ai" style={{ width: "100%" }} />
                        </div>

                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 8 }}>
                            <div>
                                <div style={{ fontSize: "0.95rem", fontWeight: 500, color: "var(--text-primary)" }}>Maintenance Mode</div>
                                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: 2 }}>Locks out regular users. Admin only access.</div>
                            </div>
                            <label style={{ position: "relative", display: "inline-block", width: "45px", height: "24px" }}>
                                <input type="checkbox" readOnly style={{ opacity: 0, width: 0, height: 0 }} />
                                <span style={{
                                    position: "absolute", cursor: "pointer", top: 0, left: 0, right: 0, bottom: 0,
                                    backgroundColor: "var(--bg-tertiary)", transition: ".4s", borderRadius: 34
                                }}>
                                    <span style={{
                                        position: "absolute", content: '""', height: "18px", width: "18px", left: "3px", bottom: "3px",
                                        backgroundColor: "var(--text-secondary)", transition: ".4s", borderRadius: "50%"
                                    }} />
                                </span>
                            </label>
                        </div>
                    </div>
                </div>

                <div className="card" style={{ padding: 24 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20, borderBottom: "1px solid var(--border-color)", paddingBottom: 16 }}>
                        <Loader size={20} color="var(--accent-orange)" />
                        <h2 style={{ fontSize: "1.1rem", fontWeight: 600 }}>Performance & Cache</h2>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <label style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: 6, display: "block" }}>SQL Query Timeout</label>
                            <select className="input" style={{ width: "100%" }}>
                                <option>15 Seconds</option>
                                <option selected>30 Seconds</option>
                                <option>60 Seconds</option>
                                <option>Unlimited</option>
                            </select>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 8 }}>
                            <div>
                                <div style={{ fontSize: "0.95rem", fontWeight: 500, color: "var(--text-primary)" }}>Enable Result Caching</div>
                                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: 2 }}>Caches identical SQL queries for 15 minutes to save DB load.</div>
                            </div>
                            <label style={{ position: "relative", display: "inline-block", width: "45px", height: "24px" }}>
                                <input type="checkbox" checked readOnly style={{ opacity: 0, width: 0, height: 0 }} />
                                <span style={{
                                    position: "absolute", cursor: "pointer", top: 0, left: 0, right: 0, bottom: 0,
                                    backgroundColor: "var(--accent-green)", transition: ".4s", borderRadius: 34
                                }}>
                                    <span style={{
                                        position: "absolute", content: '""', height: "18px", width: "18px", left: "24px", bottom: "3px",
                                        backgroundColor: "white", transition: ".4s", borderRadius: "50%"
                                    }} />
                                </span>
                            </label>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
