/* ═══════════════════════════════════════════════════
   LoginHistory — filterable, paginated audit log
   ═══════════════════════════════════════════════════ */

import { useState, useEffect, useCallback } from "react";
import { RefreshCw, Search, Filter } from "lucide-react";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext";

interface HistoryRow {
    id: number;
    username: string;
    role: string;
    login_time: string;
    logout_time?: string;
    ip_address: string;
    status: string;
    duration_seconds: number;
}

const STATUS_BADGE: Record<string, string> = {
    active: "badge-green",
    logout: "badge-gray",
    expired: "badge-amber",
};

const ROLE_BADGE: Record<string, string> = {
    Admin: "badge-green",
    Dev: "badge-blue",
    User: "badge-amber",
};

function fmtDuration(s: number) {
    if (s < 60) return `${Math.floor(s)}s`;
    if (s < 3600) return `${Math.floor(s / 60)}m`;
    return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`;
}

export default function LoginHistory() {
    const { user } = useAuth();
    const [rows, setRows] = useState<HistoryRow[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ page: String(page), page_size: "30" });
            if (search) params.set("username", search);
            if (roleFilter) params.set("role", roleFilter);
            if (statusFilter) params.set("status_filter", statusFilter);

            const res = await axios.get(`/api/admin/login-history?${params}`, {
                headers: { Authorization: `Bearer ${user?.token}` }
            });
            setRows(res.data.history || []);
            setTotal(res.data.total || 0);
        } catch {
            setRows([]);
        } finally {
            setLoading(false);
        }
    }, [user?.token, page, search, roleFilter, statusFilter]);

    useEffect(() => { load(); }, [load]);

    const totalPages = Math.ceil(total / 30) || 1;

    return (
        <div>
            {/* Summary badges */}
            <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
                <div className="card-p" style={{ flex: 1, minWidth: 140 }}>
                    <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", marginBottom: 4 }}>Total Records</div>
                    <div style={{ fontFamily: "var(--font-heading)", fontSize: "1.8rem", fontWeight: 800 }}>{total.toLocaleString()}</div>
                </div>
                <div className="card-p" style={{ flex: 1, minWidth: 140 }}>
                    <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", marginBottom: 4 }}>Page</div>
                    <div style={{ fontFamily: "var(--font-heading)", fontSize: "1.8rem", fontWeight: 800 }}>{page} / {totalPages}</div>
                </div>
            </div>

            {/* Filters */}
            <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
                <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
                    <Search size={14} style={{
                        position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)",
                        color: "var(--text-muted)", pointerEvents: "none"
                    }} />
                    <input className="input" style={{ paddingLeft: 32 }} placeholder="Search username…"
                        value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <Filter size={14} style={{ color: "var(--text-muted)" }} />
                </div>
                <select className="input" style={{ width: "auto", minWidth: 120 }} value={roleFilter}
                    onChange={e => { setRoleFilter(e.target.value); setPage(1); }}>
                    <option value="">All Roles</option>
                    <option value="Admin">Admin</option>
                    <option value="Dev">Dev</option>
                    <option value="User">User</option>
                </select>
                <select className="input" style={{ width: "auto", minWidth: 130 }} value={statusFilter}
                    onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
                    <option value="">All Statuses</option>
                    <option value="active">Active</option>
                    <option value="logout">Logged Out</option>
                    <option value="expired">Expired</option>
                </select>
                <button className="btn-ghost" onClick={load}><RefreshCw size={14} /></button>
            </div>

            {/* Table */}
            <div className="card" style={{ overflow: "hidden" }}>
                {loading ? (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 200, gap: 12 }}>
                        <div className="spinner" /> <span style={{ color: "var(--text-secondary)" }}>Loading history…</span>
                    </div>
                ) : (
                    <div style={{ overflowX: "auto" }}>
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>#</th><th>Username</th><th>Role</th><th>Login</th><th>Logout</th>
                                    <th>Duration</th><th>IP</th><th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.length === 0 ? (
                                    <tr><td colSpan={8} style={{ textAlign: "center", padding: 32, color: "var(--text-muted)" }}>
                                        No history found
                                    </td></tr>
                                ) : (
                                    rows.map(r => (
                                        <tr key={r.id}>
                                            <td style={{ fontFamily: "var(--font-code)", fontSize: "0.75rem", color: "var(--text-muted)" }}>{r.id}</td>
                                            <td style={{ fontWeight: 600 }}>{r.username}</td>
                                            <td><span className={`badge ${ROLE_BADGE[r.role] || "badge-gray"}`}>{r.role}</span></td>
                                            <td style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                                                {new Date(r.login_time).toLocaleString()}
                                            </td>
                                            <td style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                                                {r.logout_time ? new Date(r.logout_time).toLocaleString() : "—"}
                                            </td>
                                            <td style={{ fontSize: "0.78rem" }}>{fmtDuration(r.duration_seconds)}</td>
                                            <td style={{ fontFamily: "var(--font-code)", fontSize: "0.75rem" }}>{r.ip_address}</td>
                                            <td><span className={`badge ${STATUS_BADGE[r.status] || "badge-gray"}`}>{r.status}</span></td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Pagination */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 16 }}>
                <button className="btn-secondary" disabled={page <= 1} onClick={() => setPage(p => p - 1)}
                    style={{ padding: "7px 16px" }}>
                    ← Prev
                </button>
                <span style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                    Page {page} of {totalPages}
                </span>
                <button className="btn-secondary" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}
                    style={{ padding: "7px 16px" }}>
                    Next →
                </button>
            </div>
        </div>
    );
}
