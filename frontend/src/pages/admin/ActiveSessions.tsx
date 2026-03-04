/* ═══════════════════════════════════════════════════
   ActiveSessions — live list of active logins
   ═══════════════════════════════════════════════════ */

import { useState, useEffect, useCallback } from "react";
import { RefreshCw, LogOut, Activity } from "lucide-react";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext";

interface Session {
    id: number;
    user_id: number;
    username: string;
    role: string;
    login_time: string;
    ip_address: string;
    user_agent: string;
    session_id: string;
    duration_seconds: number;
}

function fmtDuration(seconds: number) {
    if (seconds < 60) return `${Math.floor(seconds)}s`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
    return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
}

const ROLE_BADGE: Record<string, string> = {
    Admin: "badge-green",
    Dev: "badge-blue",
    User: "badge-amber",
};

export default function ActiveSessions() {
    const { user } = useAuth();
    const [sessions, setSessions] = useState<Session[]>([]);
    const [loading, setLoading] = useState(true);
    const [terminating, setTerminating] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await axios.get("/api/admin/active-sessions", {
                headers: { Authorization: `Bearer ${user?.token}` }
            });
            setSessions(res.data.sessions || []);
        } catch {
            setSessions([]);
        } finally {
            setLoading(false);
        }
    }, [user?.token]);

    useEffect(() => {
        load();
        const interval = setInterval(load, 30000); // refresh every 30s
        return () => clearInterval(interval);
    }, [load]);

    const endSession = async (sessionId: string) => {
        if (!confirm("Force-logout this session?")) return;
        setTerminating(sessionId);
        try {
            await axios.post(`/api/admin/sessions/${sessionId}/end`, {}, {
                headers: { Authorization: `Bearer ${user?.token}` }
            });
            load();
        } catch { /* ignore */ }
        setTerminating(null);
    };

    return (
        <div>
            {/* Stats row */}
            <div style={{ display: "flex", gap: 14, marginBottom: 20 }}>
                {[
                    { label: "Active Sessions", value: sessions.length, color: "var(--accent-green)" },
                    { label: "Admin Sessions", value: sessions.filter(s => s.role === "Admin").length, color: "var(--accent-green)" },
                    { label: "Dev Sessions", value: sessions.filter(s => s.role === "Dev").length, color: "var(--accent-blue)" },
                    { label: "User Sessions", value: sessions.filter(s => s.role === "User").length, color: "var(--accent-amber)" },
                ].map(s => (
                    <div key={s.label} className="card-p" style={{ flex: 1 }}>
                        <div style={{
                            fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: 600,
                            textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6
                        }}>{s.label}</div>
                        <div style={{ fontFamily: "var(--font-heading)", fontSize: "1.8rem", fontWeight: 800, color: s.color }}>
                            {s.value}
                        </div>
                    </div>
                ))}
            </div>

            {/* Table header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div className="live-dot" />
                    <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>Live Sessions</span>
                </div>
                <button className="btn-ghost" onClick={load}>
                    <RefreshCw size={14} /> Refresh
                </button>
            </div>

            <div className="card" style={{ overflow: "hidden" }}>
                {loading ? (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 200, gap: 12 }}>
                        <div className="spinner" /> <span style={{ color: "var(--text-secondary)" }}>Loading sessions…</span>
                    </div>
                ) : sessions.length === 0 ? (
                    <div className="empty-state">
                        <Activity size={40} />
                        <p>No active sessions</p>
                    </div>
                ) : (
                    <div style={{ overflowX: "auto" }}>
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>User</th><th>Role</th><th>Login Time</th><th>Duration</th>
                                    <th>IP Address</th><th>Browser</th>
                                    {user?.role === "Admin" && <th>Action</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {sessions.map(s => (
                                    <tr key={s.id}>
                                        <td style={{ fontWeight: 600 }}>{s.username}</td>
                                        <td><span className={`badge ${ROLE_BADGE[s.role] || "badge-gray"}`}>{s.role}</span></td>
                                        <td style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                                            {new Date(s.login_time).toLocaleString()}
                                        </td>
                                        <td>
                                            <span className="badge badge-green">{fmtDuration(s.duration_seconds)}</span>
                                        </td>
                                        <td style={{ fontFamily: "var(--font-code)", fontSize: "0.78rem" }}>
                                            {s.ip_address}
                                        </td>
                                        <td style={{ fontSize: "0.72rem", color: "var(--text-muted)", maxWidth: 200 }}>
                                            {s.user_agent?.split(" ")[0] || "—"}
                                        </td>
                                        {user?.role === "Admin" && (
                                            <td>
                                                <button
                                                    className="btn-ghost"
                                                    style={{ color: "var(--accent-red)", padding: "4px 10px", fontSize: "0.75rem" }}
                                                    onClick={() => endSession(s.session_id)}
                                                    disabled={terminating === s.session_id}
                                                >
                                                    <LogOut size={12} />
                                                    {terminating === s.session_id ? "…" : "End"}
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
