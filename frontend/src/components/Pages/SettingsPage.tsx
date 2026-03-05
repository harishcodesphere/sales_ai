/* ═══════════════════════════════════════════════════
   SettingsPage — User/Dev/Admin Settings
   Profile, Preferences, Voice, Notifications, API Keys
   ═══════════════════════════════════════════════════ */

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    User, Bell, Shield, Mic, Palette,
    Key, Moon, Sun, Monitor, ChevronRight, Save,
    Check, ToggleLeft, ToggleRight
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

// Color tokens
const C = "#0ea5e9", V = "#8b5cf6", E = "#10b981", A = "#f59e0b";

interface SettingToggleProps {
    label: string;
    description: string;
    enabled: boolean;
    onToggle: () => void;
    color?: string;
}

function SettingToggle({ label, description, enabled, onToggle, color = C }: SettingToggleProps) {
    return (
        <div
            style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "16px 20px", borderRadius: 12,
                background: "rgba(255,255,255,0.02)", border: "1px solid var(--border)",
                transition: "all 0.2s", cursor: "pointer"
            }}
            onClick={onToggle}
            onMouseEnter={e => { e.currentTarget.style.borderColor = `${color}40`; e.currentTarget.style.background = `${color}05`; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.background = "rgba(255,255,255,0.02)"; }}
        >
            <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--text-primary)", marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", lineHeight: 1.4 }}>{description}</div>
            </div>
            <div style={{ marginLeft: 16 }}>
                {enabled ? (
                    <ToggleRight size={28} color={color} style={{ transition: "all 0.2s" }} />
                ) : (
                    <ToggleLeft size={28} color="var(--text-muted)" style={{ transition: "all 0.2s" }} />
                )}
            </div>
        </div>
    );
}

type SettingsTab = "profile" | "voice" | "appearance" | "notifications" | "security" | "api";

const tabs: { id: SettingsTab; label: string; icon: React.ReactNode; color: string }[] = [
    { id: "profile", label: "Profile", icon: <User size={18} />, color: C },
    { id: "voice", label: "Voice & Audio", icon: <Mic size={18} />, color: V },
    { id: "appearance", label: "Appearance", icon: <Palette size={18} />, color: A },
    { id: "notifications", label: "Notifications", icon: <Bell size={18} />, color: E },
    { id: "security", label: "Security", icon: <Shield size={18} />, color: "#ef4444" },
    { id: "api", label: "API Keys", icon: <Key size={18} />, color: A },
];

export default function SettingsPage() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<SettingsTab>("profile");
    const [saved, setSaved] = useState(false);

    // Profile
    const [displayName, setDisplayName] = useState(user?.username || "");
    const [email, setEmail] = useState(user?.username ? `${user.username}@tai.com` : "");

    // Voice
    const [voiceInput, setVoiceInput] = useState(true);
    const [voiceOutput, setVoiceOutput] = useState(true);
    const [voiceSpeed, setVoiceSpeed] = useState(1.0);
    const [voiceTone, setVoiceTone] = useState<"male" | "female">("female");
    const [autoListen, setAutoListen] = useState(false);

    // Appearance
    const [theme, setTheme] = useState<"dark" | "light" | "system">("dark");
    const [compactMode, setCompactMode] = useState(false);
    const [animations, setAnimations] = useState(true);

    // Notifications
    const [queryAlerts, setQueryAlerts] = useState(true);
    const [systemAlerts, setSystemAlerts] = useState(true);
    const [soundAlerts, setSoundAlerts] = useState(false);

    // Security
    const [twoFactor, setTwoFactor] = useState(false);
    const [sessionTimeout, setSessionTimeout] = useState(30);

    const handleSave = () => {
        // Save to localStorage
        localStorage.setItem("tai_voice_input", JSON.stringify(voiceInput));
        localStorage.setItem("tai_voice_output", JSON.stringify(voiceOutput));
        localStorage.setItem("tai_voice_speed", JSON.stringify(voiceSpeed));
        localStorage.setItem("tai_voice_tone", voiceTone);
        localStorage.setItem("tai_auto_listen", JSON.stringify(autoListen));
        localStorage.setItem("tai_theme", theme);
        localStorage.setItem("tai_compact", JSON.stringify(compactMode));
        localStorage.setItem("tai_animations", JSON.stringify(animations));

        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const renderContent = () => {
        switch (activeTab) {
            case "profile":
                return (
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 12 }}>
                            <div style={{
                                width: 80, height: 80, borderRadius: 20,
                                background: `linear-gradient(135deg, ${C}, ${V})`,
                                display: "flex", alignItems: "center", justifyContent: "center",
                                fontSize: "2rem", fontWeight: 900, color: "#fff",
                                boxShadow: `0 8px 24px ${C}30`
                            }}>
                                {(user?.username || "U")[0].toUpperCase()}
                            </div>
                            <div>
                                <div style={{ fontSize: "1.4rem", fontWeight: 900, color: "var(--text-primary)" }}>{user?.username || "User"}</div>
                                <div style={{ fontSize: "0.8rem", color: C, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em" }}>{user?.role || "User"}</div>
                            </div>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.08em" }}>Display Name</label>
                            <input
                                value={displayName} onChange={e => setDisplayName(e.target.value)}
                                style={{
                                    padding: "12px 16px", borderRadius: 10, border: "1px solid var(--border)",
                                    background: "rgba(255,255,255,0.03)", color: "var(--text-primary)",
                                    fontSize: "0.9rem", outline: "none"
                                }}
                            />
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.08em" }}>Email</label>
                            <input
                                value={email} onChange={e => setEmail(e.target.value)}
                                style={{
                                    padding: "12px 16px", borderRadius: 10, border: "1px solid var(--border)",
                                    background: "rgba(255,255,255,0.03)", color: "var(--text-primary)",
                                    fontSize: "0.9rem", outline: "none"
                                }}
                            />
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.08em" }}>Role</label>
                            <div style={{
                                padding: "12px 16px", borderRadius: 10, border: "1px solid var(--border)",
                                background: "rgba(255,255,255,0.01)", color: "var(--text-muted)",
                                fontSize: "0.9rem"
                            }}>
                                {user?.role || "User"} — managed by administrator
                            </div>
                        </div>
                    </div>
                );

            case "voice":
                return (
                    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                        <div style={{
                            padding: "16px 20px", borderRadius: 12,
                            background: `${V}08`, border: `1px solid ${V}20`,
                            display: "flex", alignItems: "center", gap: 12
                        }}>
                            <Mic size={20} color={V} />
                            <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                                Voice features use your browser's built-in <strong style={{ color: V }}>Web Speech API</strong>. No data is sent to external servers.
                            </div>
                        </div>

                        <SettingToggle
                            label="Voice Input (Speech-to-Text)"
                            description="Use your microphone to dictate queries in the AI Query Studio and Chatbot"
                            enabled={voiceInput} onToggle={() => setVoiceInput(!voiceInput)} color={V}
                        />
                        <SettingToggle
                            label="Voice Output (Text-to-Speech)"
                            description="AI responses will be read aloud automatically. You can pause anytime."
                            enabled={voiceOutput} onToggle={() => setVoiceOutput(!voiceOutput)} color={C}
                        />
                        <SettingToggle
                            label="Auto-Listen Mode"
                            description="Microphone stays active after each response for continuous conversation"
                            enabled={autoListen} onToggle={() => setAutoListen(!autoListen)} color={E}
                        />

                        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
                            <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                                Voice Speed: {voiceSpeed.toFixed(1)}x
                            </label>
                            <input
                                type="range" min="0.5" max="2.0" step="0.1" value={voiceSpeed}
                                onChange={e => setVoiceSpeed(parseFloat(e.target.value))}
                                style={{ width: "100%", accentColor: V }}
                            />
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.65rem", color: "var(--text-muted)" }}>
                                <span>Slow 0.5x</span><span>Normal 1.0x</span><span>Fast 2.0x</span>
                            </div>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.08em" }}>Voice Tone</label>
                            <div style={{ display: "flex", gap: 10 }}>
                                {(["female", "male"] as const).map(t => (
                                    <button key={t} onClick={() => setVoiceTone(t)} style={{
                                        flex: 1, padding: "12px", borderRadius: 10, border: `1px solid ${voiceTone === t ? V : "var(--border)"}`,
                                        background: voiceTone === t ? `${V}15` : "rgba(255,255,255,0.02)",
                                        color: voiceTone === t ? V : "var(--text-secondary)",
                                        fontWeight: 700, fontSize: "0.85rem", cursor: "pointer", transition: "all 0.2s",
                                        textTransform: "capitalize"
                                    }}>
                                        {t === "female" ? "🎙️ " : "🎤 "}{t}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                );

            case "appearance":
                return (
                    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.08em" }}>Theme</label>
                            <div style={{ display: "flex", gap: 10 }}>
                                {([
                                    { id: "dark" as const, icon: <Moon size={16} />, label: "Dark" },
                                    { id: "light" as const, icon: <Sun size={16} />, label: "Light" },
                                    { id: "system" as const, icon: <Monitor size={16} />, label: "System" },
                                ]).map(t => (
                                    <button key={t.id} onClick={() => setTheme(t.id)} style={{
                                        flex: 1, padding: "14px", borderRadius: 12,
                                        border: `1px solid ${theme === t.id ? A : "var(--border)"}`,
                                        background: theme === t.id ? `${A}15` : "rgba(255,255,255,0.02)",
                                        color: theme === t.id ? A : "var(--text-secondary)",
                                        fontWeight: 700, fontSize: "0.82rem", cursor: "pointer",
                                        display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                                        transition: "all 0.2s"
                                    }}>
                                        {t.icon} {t.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <SettingToggle label="Compact Mode" description="Reduce spacing and padding for denser information display" enabled={compactMode} onToggle={() => setCompactMode(!compactMode)} color={A} />
                        <SettingToggle label="Animations" description="Enable smooth transitions and micro-animations throughout the UI" enabled={animations} onToggle={() => setAnimations(!animations)} color={A} />
                    </div>
                );

            case "notifications":
                return (
                    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                        <SettingToggle label="Query Completion Alerts" description="Get notified when long-running queries finish" enabled={queryAlerts} onToggle={() => setQueryAlerts(!queryAlerts)} color={E} />
                        <SettingToggle label="System Alerts" description="Receive alerts for system health changes and maintenance" enabled={systemAlerts} onToggle={() => setSystemAlerts(!systemAlerts)} color={E} />
                        <SettingToggle label="Sound Effects" description="Play sounds for notifications and query completions" enabled={soundAlerts} onToggle={() => setSoundAlerts(!soundAlerts)} color={E} />
                    </div>
                );

            case "security":
                return (
                    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                        <SettingToggle label="Two-Factor Authentication" description="Add an extra layer of security with TOTP-based 2FA" enabled={twoFactor} onToggle={() => setTwoFactor(!twoFactor)} color="#ef4444" />
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                                Session Timeout: {sessionTimeout} minutes
                            </label>
                            <input
                                type="range" min="5" max="120" step="5" value={sessionTimeout}
                                onChange={e => setSessionTimeout(parseInt(e.target.value))}
                                style={{ width: "100%", accentColor: "#ef4444" }}
                            />
                        </div>
                        <button style={{
                            padding: "12px 20px", borderRadius: 10, border: "1px solid rgba(239,68,68,0.3)",
                            background: "rgba(239,68,68,0.08)", color: "#ef4444", fontWeight: 700,
                            fontSize: "0.85rem", cursor: "pointer", transition: "all 0.2s"
                        }}>
                            Change Password
                        </button>
                    </div>
                );

            case "api":
                return (
                    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                        <div style={{
                            padding: "16px 20px", borderRadius: 12,
                            background: `${A}08`, border: `1px solid ${A}20`,
                            display: "flex", alignItems: "center", gap: 12
                        }}>
                            <Key size={20} color={A} />
                            <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                                API keys allow programmatic access to the TAI platform. Keep them secure.
                            </div>
                        </div>
                        <div style={{
                            padding: "16px 20px", borderRadius: 12, border: "1px solid var(--border)",
                            background: "rgba(255,255,255,0.02)", display: "flex", justifyContent: "space-between", alignItems: "center"
                        }}>
                            <div>
                                <div style={{ fontWeight: 700, fontSize: "0.85rem", color: "var(--text-primary)" }}>Primary API Key</div>
                                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontFamily: "var(--font-code)", marginTop: 4 }}>tai_sk_••••••••••••••••</div>
                            </div>
                            <button style={{
                                padding: "8px 16px", borderRadius: 8, border: "1px solid var(--border)",
                                background: "transparent", color: "var(--text-secondary)", fontSize: "0.75rem",
                                fontWeight: 600, cursor: "pointer"
                            }}>
                                Regenerate
                            </button>
                        </div>
                    </div>
                );
        }
    };

    return (
        <div style={{ display: "flex", gap: 24, maxWidth: 1100, margin: "0 auto" }}>
            {/* Settings Sidebar */}
            <div style={{ width: 260, flexShrink: 0 }}>
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                    <div className="card glass" style={{ padding: 16 }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                            {tabs.map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    style={{
                                        display: "flex", alignItems: "center", gap: 12, padding: "12px 16px",
                                        borderRadius: 10, border: "none", cursor: "pointer",
                                        background: activeTab === tab.id ? `${tab.color}15` : "transparent",
                                        color: activeTab === tab.id ? tab.color : "var(--text-secondary)",
                                        fontWeight: activeTab === tab.id ? 800 : 600,
                                        fontSize: "0.85rem", transition: "all 0.2s", width: "100%", textAlign: "left"
                                    }}
                                >
                                    {tab.icon}
                                    <span style={{ flex: 1 }}>{tab.label}</span>
                                    {activeTab === tab.id && <ChevronRight size={14} />}
                                </button>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Settings Content */}
            <div style={{ flex: 1, minWidth: 0 }}>
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    <div className="card glass" style={{ padding: 32 }}>
                        {/* Header */}
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
                            <div>
                                <h2 style={{ fontSize: "1.4rem", fontWeight: 900, color: "var(--text-primary)", marginBottom: 4 }}>
                                    {tabs.find(t => t.id === activeTab)?.label}
                                </h2>
                                <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                                    {activeTab === "profile" && "Manage your account information"}
                                    {activeTab === "voice" && "Configure speech-to-text and text-to-speech"}
                                    {activeTab === "appearance" && "Customize your visual experience"}
                                    {activeTab === "notifications" && "Control alert preferences"}
                                    {activeTab === "security" && "Protect your account"}
                                    {activeTab === "api" && "Manage API access keys"}
                                </div>
                            </div>
                            <button
                                onClick={handleSave}
                                style={{
                                    display: "flex", alignItems: "center", gap: 8,
                                    padding: "10px 24px", borderRadius: 10, border: "none",
                                    background: saved ? E : `linear-gradient(135deg, ${C}, ${V})`,
                                    color: "#fff", fontWeight: 800, fontSize: "0.85rem",
                                    cursor: "pointer", boxShadow: `0 4px 16px ${saved ? E : C}30`,
                                    transition: "all 0.3s"
                                }}
                            >
                                {saved ? <><Check size={16} /> Saved!</> : <><Save size={16} /> Save Changes</>}
                            </button>
                        </div>

                        {/* Tab Content */}
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.15 }}
                            >
                                {renderContent()}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
