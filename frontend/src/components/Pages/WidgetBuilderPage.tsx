/* ═══════════════════════════════════════════════════
   WidgetBuilderPage — create custom analytics widgets
   ═══════════════════════════════════════════════════ */

import { useState, useEffect } from "react";
import { Plus, BarChart3, PieChart, Activity, Box, Trash2, Edit, Loader2, X } from "lucide-react";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext";

const COMPONENT_TYPES = [
    { type: "BarChart", icon: <BarChart3 size={16} /> },
    { type: "PieChart", icon: <PieChart size={16} /> },
    { type: "MetricCard", icon: <Activity size={16} /> },
    { type: "DataTable", icon: <Box size={16} /> },
];

export default function WidgetBuilderPage() {
    const { user } = useAuth();
    const [widgets, setWidgets] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreate, setShowCreate] = useState(false);
    const [newName, setNewName] = useState("");
    const [newType, setNewType] = useState("BarChart");
    const [newSize, setNewSize] = useState("Medium");
    const [saving, setSaving] = useState(false);

    const token = user?.token || "";

    const loadWidgets = async () => {
        setLoading(true);
        try {
            const res = await axios.get("/api/admin/widgets", {
                headers: { Authorization: `Bearer ${token}` }
            });
            setWidgets(res.data.widgets || []);
        } catch (err) {
            console.error("Failed to fetch widgets");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadWidgets(); }, [token]);

    const handleCreate = async () => {
        if (!newName) return;
        setSaving(true);
        try {
            await axios.post("/api/admin/widgets", {
                name: newName,
                type: newType,
                size: newSize
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setShowCreate(false);
            setNewName("");
            loadWidgets();
        } catch (err) {
            alert("Failed to create widget");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Delete this widget?")) return;
        try {
            await axios.delete(`/api/admin/widgets/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            loadWidgets();
        } catch (err) {
            alert("Failed to delete widget");
        }
    };

    if (loading) {
        return (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "50vh", gap: 12 }}>
                <Loader2 className="spinner" size={24} />
                <span style={{ color: "var(--text-secondary)" }}>Loading Widgets…</span>
            </div>
        );
    }

    return (
        <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 24 }}>
                <div>
                    <h2 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: 8 }}>Widget Builder</h2>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Design and deploy custom visualization components for the main dashboard.</p>
                </div>
                <button className="btn-primary" onClick={() => setShowCreate(true)}>
                    <Plus size={16} /> New Widget
                </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
                {widgets.map(w => (
                    <div key={w.id} className="card-p" style={{ position: "relative" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <div style={{ background: "rgba(99,102,241,0.1)", padding: 6, borderRadius: 6, color: "var(--accent-primary)" }}>
                                    {COMPONENT_TYPES.find(c => c.type === w.type)?.icon}
                                </div>
                                <span style={{ fontWeight: 700, fontSize: "0.95rem" }}>{w.name}</span>
                            </div>
                            <span className="badge" style={{ fontSize: "0.6rem" }}>{w.size}</span>
                        </div>

                        <div style={{ height: 100, background: "rgba(0,0,0,0.2)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", border: "1px dashed var(--border)" }}>
                            <span style={{ fontSize: "0.75rem", color: "var(--text-tertiary)" }}>Widget Preview Area</span>
                        </div>

                        <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                            <button className="btn-ghost" style={{ flex: 1, fontSize: "0.75rem" }}><Edit size={12} /> Edit</button>
                            <button className="btn-ghost" style={{ flex: 1, fontSize: "0.75rem", color: "var(--accent-rose)" }}
                                onClick={() => handleDelete(w.id)}>
                                <Trash2 size={12} /> Delete
                            </button>
                        </div>
                    </div>
                ))}

                <button className="card-p" onClick={() => setShowCreate(true)} style={{ border: "2px dashed var(--border)", background: "transparent", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, minHeight: 180, cursor: "pointer" }}>
                    <div style={{ width: 40, height: 40, borderRadius: "50%", background: "var(--bg-secondary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Plus size={20} color="var(--text-tertiary)" />
                    </div>
                    <span style={{ fontSize: "0.9rem", color: "var(--text-muted)", fontWeight: 600 }}>Create New Widget</span>
                </button>
            </div>

            {showCreate && (
                <div className="modal-backdrop">
                    <div className="modal-box" style={{ maxWidth: 400 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
                            <h3 style={{ fontWeight: 700 }}>New Widget</h3>
                            <button className="btn-ghost" onClick={() => setShowCreate(false)}><X size={18} /></button>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                            <div>
                                <label style={{ display: "block", fontSize: "0.8rem", marginBottom: 6 }}>Widget Name</label>
                                <input className="input" value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. Sales Trends" />
                            </div>
                            <div>
                                <label style={{ display: "block", fontSize: "0.8rem", marginBottom: 6 }}>Chart Type</label>
                                <select className="input" value={newType} onChange={e => setNewType(e.target.value)}>
                                    {COMPONENT_TYPES.map(c => <option key={c.type} value={c.type}>{c.type}</option>)}
                                </select>
                            </div>
                            <div>
                                <label style={{ display: "block", fontSize: "0.8rem", marginBottom: 6 }}>Grid Size</label>
                                <select className="input" value={newSize} onChange={e => setNewSize(e.target.value)}>
                                    <option>Small</option>
                                    <option>Medium</option>
                                    <option>Large</option>
                                </select>
                            </div>
                            <button className="btn-primary" onClick={handleCreate} disabled={saving} style={{ marginTop: 8 }}>
                                {saving ? "Creating…" : "Create"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
