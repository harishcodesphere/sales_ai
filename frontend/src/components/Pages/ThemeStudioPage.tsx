/* ═══════════════════════════════════════════════════
   ThemeStudioPage — customize platform aesthetics
   ═══════════════════════════════════════════════════ */

import { useState, useEffect } from "react";
import { Palette, RefreshCcw, Save, Loader2, Check } from "lucide-react";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext";

export default function ThemeStudioPage() {
    const { user } = useAuth();
    const [primary, setPrimary] = useState("#8b5cf6");
    const [secondary, setSecondary] = useState("#ec4899");
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [loading, setLoading] = useState(true);

    const token = user?.token || "";

    useEffect(() => {
        const fetchTheme = async () => {
            try {
                const res = await axios.get("/api/admin/theme", {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setPrimary(res.data.primary_color);
                setSecondary(res.data.secondary_color);
            } catch (err) {
                console.error("Failed to fetch theme:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchTheme();
    }, [token]);

    const handleApply = async () => {
        setSaving(true);
        setSaved(false);
        try {
            await axios.post("/api/admin/theme", {
                primary_color: primary,
                secondary_color: secondary
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Apply locally to the document
            document.documentElement.style.setProperty("--accent-violet", primary);
            document.documentElement.style.setProperty("--accent-rose", secondary);

            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (err) {
            alert("Failed to save theme");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "50vh", gap: 12 }}>
                <Loader2 className="spinner" size={24} />
                <span style={{ color: "var(--text-secondary)" }}>Loading Studio…</span>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: 800 }}>
            <div style={{ marginBottom: 24 }}>
                <h2 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: 8 }}>Theme Studio</h2>
                <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
                    Configure the design tokens and neon accents for the Sales_AI platform.
                </p>
            </div>

            <div className="grid grid-2" style={{ gap: 24, alignItems: "start" }}>
                <div className="card-p" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                    <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: -10 }}>Core Palette</h3>

                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                            <div style={{ width: 14, height: 14, borderRadius: 2, background: primary }} />
                            <span style={{ fontSize: "0.9rem" }}>Primary Accent</span>
                        </div>
                        <input type="color" value={primary} onChange={e => setPrimary(e.target.value)}
                            style={{ background: "none", border: "none", width: 40, height: 40, cursor: "pointer" }} />
                    </div>

                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                            <div style={{ width: 14, height: 14, borderRadius: 2, background: secondary }} />
                            <span style={{ fontSize: "0.9rem" }}>Secondary Accent</span>
                        </div>
                        <input type="color" value={secondary} onChange={e => setSecondary(e.target.value)}
                            style={{ background: "none", border: "none", width: 40, height: 40, cursor: "pointer" }} />
                    </div>

                    <div style={{ marginTop: 10, display: "flex", gap: 10 }}>
                        <button className="btn-primary" style={{ flex: 1 }} onClick={handleApply} disabled={saving}>
                            {saving ? <Loader2 className="spinner" size={14} /> : (saved ? <Check size={14} /> : <Save size={14} />)}
                            {saving ? " Applying…" : (saved ? " Applied!" : " Apply Changes")}
                        </button>
                        <button className="btn-ghost" onClick={() => { setPrimary("#8b5cf6"); setSecondary("#ec4899"); }}>
                            <RefreshCcw size={14} />
                        </button>
                    </div>
                </div>

                <div className="card-p">
                    <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: 16 }}>Live Preview</h3>
                    <div style={{ padding: 20, borderRadius: 12, background: "var(--bg-secondary)", border: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: 12 }}>
                        <div style={{ height: 12, width: "60%", background: "var(--bg-tertiary)", borderRadius: 6 }} />
                        <div style={{ height: 40, width: "100%", background: `linear-gradient(90deg, ${primary}, ${secondary})`, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: "0.8rem", fontWeight: 700 }}>
                            Neon Gradient Preview
                        </div>
                        <div style={{ display: "flex", gap: 8 }}>
                            <div style={{ height: 10, width: 40, background: primary, borderRadius: 99, opacity: 0.3 }} />
                            <div style={{ height: 10, width: 60, background: secondary, borderRadius: 99, opacity: 0.3 }} />
                        </div>
                    </div>
                </div>
            </div>

            <div className="card-p" style={{ marginTop: 24 }}>
                <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: 16 }}>System Presets</h3>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 12 }}>
                    {[
                        { name: "Cyberpunk", p: "#ff00ff", s: "#00ffff" },
                        { name: "Deep Sea", p: "#2563eb", s: "#10b981" },
                        { name: "Lava", p: "#ef4444", s: "#f59e0b" },
                        { name: "Royal", p: "#8b5cf6", s: "#ec4899" },
                    ].map(theme => (
                        <button key={theme.name} className="nav-item" onClick={() => { setPrimary(theme.p); setSecondary(theme.s); }}
                            style={{ justifyContent: "center", padding: "12px", border: "1px solid var(--border)" }}>
                            <div style={{ display: "flex", gap: -4, marginRight: 8 }}>
                                <div style={{ width: 12, height: 12, borderRadius: "50%", background: theme.p, border: "2px solid #050508" }} />
                                <div style={{ width: 12, height: 12, borderRadius: "50%", background: theme.s, border: "2px solid #050508", marginLeft: -6 }} />
                            </div>
                            <span style={{ fontSize: "0.85rem" }}>{theme.name}</span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
