/* ═══════════════════════════════════════════════════
   AppTopBar — top navigation bar with theme toggle,
   notifications, and user menu
   ═══════════════════════════════════════════════════ */

import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Sun, Moon, Bell, ChevronDown, LogOut, User, Globe as GlobeIcon } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "react-i18next";

const PAGE_TITLES: Record<string, string> = {
    "/user/dashboard": "Dashboard Overview",
    "/user/query": "AI Query Studio",
    "/user/reports": "My Reports",
    "/user/saved-queries": "Saved Queries",
    "/user/explorer": "Data Explorer",
    "/admin/overview": "Dashboard Overview",
    "/admin/query": "AI Query Studio",
    "/admin/explorer": "Data Explorer",
    "/admin/users": "User Management",
    "/admin/active-sessions": "Active Sessions",
    "/admin/login-history": "Login History",
    "/admin/system-health": "System Health",
    "/dev/overview": "Dashboard Overview",
    "/dev/query": "AI Query Studio",
    "/dev/explorer": "Data Explorer",
    "/dev/users": "User Management",
    "/dev/active-sessions": "Active Sessions",
    "/dev/login-history": "Login History",
    "/dev/system-health": "System Health",
    "/dev/schema": "Schema Manager",
    "/dev/query-lab": "Query Lab",
    "/dev/agent": "Agent Monitor",
    "/dev/logs": "System Logs",
    "/dev/api": "API Explorer",
    "/dev/theme": "Theme Studio",
    "/dev/widgets": "Widget Builder",
    "/dev/dashboard-config": "Dashboard Config",
    "/dev/flags": "Feature Flags",
    "/dev/db-console": "DB Console",
    "/dev/performance": "Performance Monitor",
    "/dev/settings": "Settings",
};

const ROLE_COLORS: Record<string, string> = {
    Admin: "var(--accent-green)",
    Dev: "var(--accent-blue)",
    User: "var(--accent-amber)",
};

interface Notification {
    id: number;
    type: "success" | "warning" | "error" | "info";
    message: string;
    time: string;
    read: boolean;
}

const MOCK_NOTIFICATIONS: Notification[] = [
    { id: 1, type: "success", message: "Query completed — 1,423 rows returned", time: "2m ago", read: false },
    { id: 2, type: "warning", message: "Slow query detected — 4.2s execution", time: "8m ago", read: false },
    { id: 3, type: "info", message: "New user devuser logged in", time: "15m ago", read: true },
];

export default function AppTopBar() {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();
    const { t } = useTranslation();
    const [showNotif, setShowNotif] = useState(false);
    const [showUser, setShowUser] = useState(false);
    const [showLang, setShowLang] = useState(false);
    const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);

    // Language Preference
    const [language, setLanguage] = useState(() => localStorage.getItem("tai_language") || "en-US");

    const LANGUAGES = [
        { code: "en-US", name: "English" },
        { code: "ta-IN", name: "Tamil" },
        { code: "de-DE", name: "German" },
        { code: "hi-IN", name: "Hindi" },
        { code: "ja-JP", name: "Japanese" }
    ];

    const handleSelectLanguage = (code: string) => {
        setLanguage(code);
        localStorage.setItem("tai_language", code);
        setShowLang(false);
        // Dispatch event so other components (like QueryStudio) can react instantly
        window.dispatchEvent(new Event("tai_language_changed"));
    };

    const pageTitle = PAGE_TITLES[location.pathname] || "Dashboard";
    const unreadCount = notifications.filter(n => !n.read).length;

    const markAllRead = () =>
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));

    const handleLogout = async () => {
        setShowUser(false);
        await logout();
        navigate("/");
    };

    const closeAllDropdowns = () => {
        setShowUser(false);
        setShowNotif(false);
        setShowLang(false);
    };

    const notifIcon = { success: "✅", warning: "⚠️", error: "❌", info: "ℹ️" };

    return (
        <header
            style={{
                position: "fixed",
                top: 0,
                left: "var(--sidebar-width)",
                right: 0,
                height: "var(--topbar-height)",
                background: "var(--bg-secondary)",
                borderBottom: "1px solid var(--border)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 24px",
                zIndex: 40,
            }}
        >
            {/* Left: Page title */}
            <div>
                <h1
                    style={{
                        fontFamily: "var(--font-heading)",
                        fontWeight: 700,
                        fontSize: "1rem",
                        color: "var(--text-primary)",
                    }}
                >
                    {t(pageTitle)}
                </h1>
            </div>

            {/* Right: actions */}
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {/* Language selector */}
                <div style={{ position: "relative" }}>
                    <button
                        className="btn-ghost"
                        onClick={() => { setShowLang(!showLang); setShowNotif(false); setShowUser(false); }}
                        title="Change Language"
                        style={{ padding: "7px 10px", display: "flex", alignItems: "center", gap: 6 }}
                    >
                        <GlobeIcon size={16} />
                        <span style={{ fontSize: "0.8rem", fontWeight: 600 }}>
                            {LANGUAGES.find(l => l.code === language)?.name.substring(0, 2).toUpperCase()}
                        </span>
                        <ChevronDown size={12} />
                    </button>

                    {showLang && (
                        <div
                            style={{
                                position: "absolute",
                                right: 0,
                                top: "calc(100% + 8px)",
                                width: 140,
                                background: "var(--bg-secondary)",
                                border: "1px solid var(--border-active)",
                                borderRadius: "var(--radius-lg)",
                                boxShadow: "var(--shadow-lg)",
                                overflow: "hidden",
                                zIndex: 100,
                            }}
                            className="animate-fade-in"
                        >
                            <div style={{ padding: "6px" }}>
                                {LANGUAGES.map(lang => (
                                    <button
                                        key={lang.code}
                                        className="nav-item"
                                        style={{ width: "100%", justifyContent: "space-between" }}
                                        onClick={() => handleSelectLanguage(lang.code)}
                                    >
                                        <span style={{ fontSize: "0.85rem", opacity: language === lang.code ? 1 : 0.7, fontWeight: language === lang.code ? 700 : 500 }}>
                                            {lang.name}
                                        </span>
                                        {language === lang.code && <span style={{ color: "var(--accent-blue)" }}>✓</span>}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Theme toggle */}
                <button
                    className="btn-ghost"
                    onClick={toggleTheme}
                    title={theme === "dark" ? "Switch to Light" : "Switch to Dark"}
                    style={{ padding: "7px 10px" }}
                >
                    {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
                </button>

                {/* Notifications */}
                <div style={{ position: "relative" }}>
                    <button
                        className="btn-ghost"
                        onClick={() => { setShowNotif(!showNotif); setShowUser(false); setShowLang(false); }}
                        style={{ padding: "7px 10px", position: "relative" }}
                    >
                        <Bell size={16} />
                        {unreadCount > 0 && (
                            <span
                                style={{
                                    position: "absolute",
                                    top: 4,
                                    right: 4,
                                    width: 16,
                                    height: 16,
                                    background: "var(--accent-red)",
                                    borderRadius: "50%",
                                    fontSize: "0.6rem",
                                    color: "white",
                                    fontWeight: 700,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                }}
                            >
                                {unreadCount}
                            </span>
                        )}
                    </button>

                    {showNotif && (
                        <div
                            style={{
                                position: "absolute",
                                right: 0,
                                top: "calc(100% + 8px)",
                                width: 320,
                                background: "var(--bg-secondary)",
                                border: "1px solid var(--border-active)",
                                borderRadius: "var(--radius-lg)",
                                boxShadow: "var(--shadow-lg)",
                                overflow: "hidden",
                                zIndex: 100,
                            }}
                            className="animate-fade-in"
                        >
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    padding: "14px 16px 10px",
                                    borderBottom: "1px solid var(--border)",
                                }}
                            >
                                <span style={{ fontWeight: 700, fontSize: "0.85rem", color: "var(--text-primary)" }}>
                                    {t("Notifications")}
                                </span>
                                <button className="btn-ghost" onClick={markAllRead} style={{ fontSize: "0.75rem" }}>
                                    {t("Mark all read")}
                                </button>
                            </div>
                            <div style={{ maxHeight: 300, overflowY: "auto" }}>
                                {notifications.map(n => (
                                    <div
                                        key={n.id}
                                        style={{
                                            display: "flex",
                                            gap: 10,
                                            padding: "12px 16px",
                                            borderBottom: "1px solid var(--border)",
                                            background: n.read ? "transparent" : "rgba(34,197,94,0.03)",
                                            transition: "background 0.15s ease",
                                        }}
                                    >
                                        <span style={{ fontSize: "0.9rem", flexShrink: 0 }}>{notifIcon[n.type]}</span>
                                        <div style={{ flex: 1 }}>
                                            <p style={{ fontSize: "0.8rem", color: "var(--text-primary)", marginBottom: 2 }}>
                                                {n.message}
                                            </p>
                                            <p style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{n.time}</p>
                                        </div>
                                        {!n.read && (
                                            <div
                                                style={{
                                                    width: 8,
                                                    height: 8,
                                                    borderRadius: "50%",
                                                    background: "var(--accent-green)",
                                                    flexShrink: 0,
                                                    marginTop: 4,
                                                }}
                                            />
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* User menu */}
                <div style={{ position: "relative" }}>
                    <button
                        className="btn-ghost"
                        onClick={() => { setShowUser(!showUser); setShowNotif(false); setShowLang(false); }}
                        style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 10px" }}
                    >
                        <div
                            style={{
                                width: 28,
                                height: 28,
                                borderRadius: "50%",
                                background: ROLE_COLORS[user?.role || "User"] + "22",
                                border: `1px solid ${ROLE_COLORS[user?.role || "User"]}44`,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "0.75rem",
                                fontWeight: 700,
                                color: ROLE_COLORS[user?.role || "User"],
                            }}
                        >
                            {user?.first_name?.[0]?.toUpperCase() || "U"}
                        </div>
                        <span style={{ fontSize: "0.85rem", color: "var(--text-primary)", fontWeight: 500 }}>
                            {user?.username}
                        </span>
                        <ChevronDown size={13} style={{ color: "var(--text-muted)" }} />
                    </button>

                    {showUser && (
                        <div
                            style={{
                                position: "absolute",
                                right: 0,
                                top: "calc(100% + 8px)",
                                width: 220,
                                background: "var(--bg-secondary)",
                                border: "1px solid var(--border-active)",
                                borderRadius: "var(--radius-lg)",
                                boxShadow: "var(--shadow-lg)",
                                overflow: "hidden",
                                zIndex: 100,
                            }}
                            className="animate-fade-in"
                        >
                            {/* User info */}
                            <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--border)" }}>
                                <div style={{ fontWeight: 700, fontSize: "0.85rem", color: "var(--text-primary)" }}>
                                    {user?.first_name} {user?.last_name}
                                </div>
                                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 2 }}>
                                    {user?.username}
                                </div>
                                <span
                                    className={`badge ${user?.role === "Admin" ? "badge-green" : user?.role === "Dev" ? "badge-blue" : "badge-amber"}`}
                                    style={{ marginTop: 6 }}
                                >
                                    {user?.role}
                                </span>
                            </div>

                            <div style={{ padding: "6px" }}>
                                <button
                                    className="nav-item"
                                    onClick={() => { setShowUser(false); }}
                                    style={{ width: "100%" }}
                                >
                                    <User size={15} /> {t("Profile")}
                                </button>
                                <button
                                    className="nav-item"
                                    onClick={handleLogout}
                                    style={{ width: "100%", color: "var(--accent-red)" }}
                                >
                                    <LogOut size={15} /> {t("Sign Out")}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Click-away overlay */}
            {(showNotif || showUser || showLang) && (
                <div
                    style={{ position: "fixed", inset: 0, zIndex: 99 }}
                    onClick={closeAllDropdowns}
                />
            )}
        </header>
    );
}
