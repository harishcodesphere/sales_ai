/* ═══════════════════════════════════════════════════
   UserManagement — CRUD table for admin/dev
   ═══════════════════════════════════════════════════ */

import { useState, useEffect, useCallback } from "react";
import { Plus, Search, Edit3, Trash2, X, Check, RefreshCw } from "lucide-react";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext";

interface UserRow {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    role: string;
    isActive: boolean;
    last_login?: string;
}

interface CreateForm {
    first_name: string;
    last_name: string;
    username: string;
    password: string;
    role: string;
}

const ROLES = ["Admin", "Dev", "User"];
const ROLE_BADGE: Record<string, string> = {
    Admin: "badge-green",
    Dev: "badge-blue",
    User: "badge-amber",
};

export default function UserManagement() {
    const { user } = useAuth();
    const [users, setUsers] = useState<UserRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [showCreate, setShowCreate] = useState(false);
    const [editId, setEditId] = useState<number | null>(null);
    const [createForm, setCreateForm] = useState<CreateForm>({
        first_name: "", last_name: "", username: "", password: "", role: "User"
    });
    const [editRole, setEditRole] = useState("User");
    const [editActive, setEditActive] = useState(true);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const token = user?.token || "";

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await axios.get("/api/admin/users", {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(res.data.users || []);
        } catch {
            setError("Failed to load users");
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => { load(); }, [load]);

    const filtered = users.filter(u =>
        u.username.toLowerCase().includes(search.toLowerCase()) ||
        u.first_name.toLowerCase().includes(search.toLowerCase()) ||
        u.last_name.toLowerCase().includes(search.toLowerCase())
    );

    const handleCreate = async () => {
        if (!createForm.first_name || !createForm.username || !createForm.password) {
            setError("Fill all required fields");
            return;
        }
        setSaving(true);
        setError("");
        try {
            await axios.post("/api/admin/users", createForm, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setShowCreate(false);
            setCreateForm({ first_name: "", last_name: "", username: "", password: "", role: "User" });
            load();
        } catch (e: unknown) {
            setError((e as { response?: { data?: { detail?: string } } }).response?.data?.detail || "Failed to create user");
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = async (uid: number) => {
        setSaving(true);
        setError("");
        try {
            await axios.put(`/api/admin/users/${uid}`, { role: editRole, is_active: editActive }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setEditId(null);
            load();
        } catch {
            setError("Failed to update user");
        } finally {
            setSaving(false);
        }
    };

    const handleDeactivate = async (uid: number) => {
        if (!confirm("Deactivate this user?")) return;
        try {
            await axios.delete(`/api/admin/users/${uid}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            load();
        } catch {
            setError("Failed to deactivate user");
        }
    };

    return (
        <div>
            {/* Header bar */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
                <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
                    <Search
                        size={15}
                        style={{
                            position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)",
                            color: "var(--text-muted)", pointerEvents: "none",
                        }}
                    />
                    <input
                        className="input"
                        style={{ paddingLeft: 36 }}
                        placeholder="Search users…"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>
                <button className="btn-ghost" onClick={load}>
                    <RefreshCw size={15} />
                </button>
                {(user?.role === "Admin" || user?.role === "Dev") && (
                    <button className="btn-primary" onClick={() => setShowCreate(true)}>
                        <Plus size={15} /> Add User
                    </button>
                )}
            </div>

            {error && (
                <div style={{
                    padding: "10px 14px", background: "var(--error-bg)", border: "1px solid rgba(239,68,68,0.2)",
                    borderRadius: "var(--radius-md)", color: "var(--accent-red)", fontSize: "0.82rem", marginBottom: 16
                }}>
                    {error}
                </div>
            )}

            {/* Table */}
            <div className="card" style={{ overflow: "hidden" }}>
                <div style={{ overflowX: "auto" }}>
                    {loading ? (
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 200, gap: 12 }}>
                            <div className="spinner" /> <span style={{ color: "var(--text-secondary)" }}>Loading users…</span>
                        </div>
                    ) : (
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>ID</th><th>Name</th><th>Username</th><th>Role</th><th>Status</th>
                                    <th>Last Login</th><th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.length === 0 ? (
                                    <tr><td colSpan={7} style={{ textAlign: "center", padding: 32, color: "var(--text-muted)" }}>
                                        No users found
                                    </td></tr>
                                ) : (
                                    filtered.map(u => (
                                        <tr key={u.id}>
                                            <td style={{ fontFamily: "var(--font-code)", fontSize: "0.78rem" }}>{u.id}</td>
                                            <td style={{ fontWeight: 600 }}>{u.first_name} {u.last_name}</td>
                                            <td style={{ fontFamily: "var(--font-code)", fontSize: "0.8rem" }}>{u.username}</td>
                                            <td>
                                                {editId === u.id ? (
                                                    <select
                                                        className="input"
                                                        style={{ padding: "4px 8px", fontSize: "0.8rem", width: "auto" }}
                                                        value={editRole}
                                                        onChange={e => setEditRole(e.target.value)}
                                                    >
                                                        {ROLES.map(r => <option key={r}>{r}</option>)}
                                                    </select>
                                                ) : (
                                                    <span className={`badge ${ROLE_BADGE[u.role] || "badge-gray"}`}>{u.role}</span>
                                                )}
                                            </td>
                                            <td>
                                                {editId === u.id ? (
                                                    <label className="toggle">
                                                        <input type="checkbox" checked={editActive} onChange={e => setEditActive(e.target.checked)} />
                                                        <span className="toggle-slider" />
                                                    </label>
                                                ) : (
                                                    <span className={`badge ${u.isActive ? "badge-green" : "badge-red"}`}>
                                                        {u.isActive ? "Active" : "Inactive"}
                                                    </span>
                                                )}
                                            </td>
                                            <td style={{ color: "var(--text-secondary)", fontSize: "0.78rem" }}>
                                                {u.last_login ? new Date(u.last_login).toLocaleString() : "—"}
                                            </td>
                                            <td>
                                                <div style={{ display: "flex", gap: 4 }}>
                                                    {editId === u.id ? (
                                                        <>
                                                            <button className="btn-primary" style={{ padding: "4px 10px", fontSize: "0.75rem" }}
                                                                onClick={() => handleEdit(u.id)} disabled={saving}>
                                                                <Check size={12} /> {saving ? "…" : "Save"}
                                                            </button>
                                                            <button className="btn-ghost" style={{ padding: "4px 8px" }} onClick={() => setEditId(null)}>
                                                                <X size={12} />
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <>
                                                            {(user?.role === "Admin" || user?.role === "Dev") && (
                                                                <>
                                                                    <button className="btn-ghost" style={{ padding: "5px 8px" }}
                                                                        onClick={() => { setEditId(u.id); setEditRole(u.role); setEditActive(u.isActive); }}>
                                                                        <Edit3 size={13} />
                                                                    </button>
                                                                    <button className="btn-ghost" style={{ padding: "5px 8px", color: "var(--accent-red)" }}
                                                                        onClick={() => handleDeactivate(u.id)}>
                                                                        <Trash2 size={13} />
                                                                    </button>
                                                                </>
                                                            )}
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Create modal */}
            {showCreate && (
                <div className="modal-backdrop">
                    <div className="modal-box">
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                            <h2 style={{ fontFamily: "var(--font-heading)", fontSize: "1rem", fontWeight: 700 }}>Create New User</h2>
                            <button className="btn-ghost" onClick={() => setShowCreate(false)} style={{ padding: "4px 8px" }}>
                                <X size={16} />
                            </button>
                        </div>
                        {error && (
                            <div style={{
                                padding: "10px", background: "var(--error-bg)", borderRadius: "var(--radius-md)",
                                color: "var(--accent-red)", fontSize: "0.8rem", marginBottom: 16
                            }}>{error}</div>
                        )}
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            {[
                                ["first_name", "First Name"], ["last_name", "Last Name"],
                                ["username", "Username"], ["password", "Password"],
                            ].map(([field, label]) => (
                                <div key={field}>
                                    <label style={{
                                        fontSize: "0.75rem", fontWeight: 600, color: "var(--text-secondary)",
                                        textTransform: "uppercase", letterSpacing: "0.04em", display: "block", marginBottom: 5
                                    }}>
                                        {label}
                                    </label>
                                    <input
                                        className="input"
                                        type={field === "password" ? "password" : "text"}
                                        value={createForm[field as keyof CreateForm]}
                                        onChange={e => setCreateForm(f => ({ ...f, [field]: e.target.value }))}
                                    />
                                </div>
                            ))}
                            <div>
                                <label style={{
                                    fontSize: "0.75rem", fontWeight: 600, color: "var(--text-secondary)",
                                    textTransform: "uppercase", letterSpacing: "0.04em", display: "block", marginBottom: 5
                                }}>
                                    Role
                                </label>
                                <select className="input" value={createForm.role}
                                    onChange={e => setCreateForm(f => ({ ...f, role: e.target.value }))}>
                                    {ROLES.map(r => <option key={r}>{r}</option>)}
                                </select>
                            </div>
                            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                                <button className="btn-primary" onClick={handleCreate} disabled={saving} style={{ flex: 1, justifyContent: "center" }}>
                                    {saving ? <><span className="spinner spinner-white" style={{ width: 14, height: 14, borderWidth: 2 }} /> Creating…</> : "Create User"}
                                </button>
                                <button className="btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
