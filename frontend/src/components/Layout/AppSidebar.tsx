/* ═══════════════════════════════════════════════════
   AppSidebar — role-aware navigation with neon accents
   ═══════════════════════════════════════════════════ */

import { useNavigate } from "react-router-dom";
import {
    LayoutDashboard, Search, Database, FileText, Bookmark,
    Users, MonitorDot, History, HeartPulse, Shield, Key, ShieldAlert,
    Activity, ClipboardList, BrainCircuit, FlaskConical, Layers,
    CreditCard, Globe, BellRing, Settings, Workflow, Bot,
    ScrollText, Palette, Code2, Settings2, Zap, HardDrive, LogOut, MessageSquare,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useTranslation } from "react-i18next";

interface NavItem { path: string; label: string; icon: React.ReactNode }
interface NavSection { title?: string; items: NavItem[] }

function rp(role: string) {
    if (role === "Admin") return "admin";
    if (role === "Dev") return "dev";
    return "user";
}

function getSections(role: string): NavSection[] {
    const p = rp(role);

    const analytics: NavSection = {
        title: "Analytics",
        items: [
            { path: "/home", label: "← Nova Home", icon: <Bot size={15} /> },
            { path: `/${p}/overview`, label: "Dashboard", icon: <LayoutDashboard size={15} /> },
            { path: `/${p}/query`, label: "AI Query Studio", icon: <Search size={15} /> },
            { path: `/${p}/reports`, label: "My Reports", icon: <FileText size={15} /> },
            { path: `/${p}/saved-queries`, label: "Saved Queries", icon: <Bookmark size={15} /> },
            { path: `/${p}/explorer`, label: "Data Explorer", icon: <Database size={15} /> },
        ],
    };

    // Correct path for user
    if (role === "User") {
        analytics.items = analytics.items.filter(item => item.label !== "Data Explorer");
        analytics.items.push({ path: `/${p}/feedback`, label: "Feedback", icon: <MessageSquare size={15} /> });
        return [analytics];
    }

    analytics.items[1].path = `/${p}/overview`;

    const administration: NavSection = {
        title: "Administration",
        items: [
            { path: `/${p}/users`, label: "User Management", icon: <Users size={15} /> },
            { path: `/${p}/active-sessions`, label: "Active Sessions", icon: <MonitorDot size={15} /> },
            { path: `/${p}/login-history`, label: "Login History", icon: <History size={15} /> },
            { path: `/${p}/system-health`, label: "System Health", icon: <HeartPulse size={15} /> },
            { path: `/${p}/billing`, label: "Billing & Invoices", icon: <CreditCard size={15} /> },
        ],
    };

    if (role === "Admin") {
        const security: NavSection = {
            title: "Security & Policy",
            items: [
                { path: `/${p}/rbac`, label: "Role-Based Access", icon: <Shield size={15} /> },
                { path: `/${p}/api-keys`, label: "API Keys", icon: <Key size={15} /> },
                { path: `/${p}/audit-logs`, label: "Audit Logs", icon: <ClipboardList size={15} /> },
                { path: `/${p}/security`, label: "Security Console", icon: <ShieldAlert size={15} /> },
            ],
        };

        const aiSettings: NavSection = {
            title: "AI & Platform",
            items: [
                { path: `/${p}/model-tuning`, label: "Model Tuning", icon: <BrainCircuit size={15} /> },
                { path: `/${p}/prompt-lab`, label: "Prompt Lab", icon: <FlaskConical size={15} /> },
                { path: `/${p}/embeddings`, label: "Embeddings Data", icon: <Layers size={15} /> },
                { path: `/${p}/data-sources`, label: "Data Sources", icon: <Database size={15} /> },
                { path: `/${p}/workflows`, label: "Custom Workflows", icon: <Workflow size={15} /> },
            ],
        };

        const sysSettings: NavSection = {
            title: "Global Config",
            items: [
                { path: `/${p}/analytics`, label: "Usage Analytics", icon: <Activity size={15} /> },
                { path: `/${p}/integrations`, label: "Integrations", icon: <Globe size={15} /> },
                { path: `/${p}/notifications`, label: "Notifications", icon: <BellRing size={15} /> },
                { path: `/${p}/global-settings`, label: "Global Settings", icon: <Settings size={15} /> },
            ],
        };

        return [analytics, administration, security, aiSettings, sysSettings];
    }

    // Dev
    const devTools: NavSection = {
        title: "Dev Tools",
        items: [
            { path: "/dev/schema", label: "Schema Manager", icon: <Layers size={15} /> },
            { path: "/dev/query-lab", label: "Query Lab", icon: <FlaskConical size={15} /> },
            { path: "/dev/agent", label: "Agent Monitor", icon: <Bot size={15} /> },
            { path: "/dev/logs", label: "System Logs", icon: <ScrollText size={15} /> },
            { path: "/dev/api", label: "API Explorer", icon: <Globe size={15} /> },
        ],
    };

    const customization: NavSection = {
        title: "Customization",
        items: [
            { path: "/dev/theme", label: "Theme Studio", icon: <Palette size={15} /> },
            { path: "/dev/widgets", label: "Widget Builder", icon: <Code2 size={15} /> },
            { path: "/dev/dashboard-config", label: "Dashboard Config", icon: <Settings2 size={15} /> },
            { path: "/dev/flags", label: "Feature Flags", icon: <Zap size={15} /> },
        ],
    };

    const system: NavSection = {
        title: "System",
        items: [
            { path: "/dev/db-console", label: "DB Console", icon: <HardDrive size={15} /> },
            { path: "/dev/performance", label: "Performance Monitor", icon: <Activity size={15} /> },
            { path: "/dev/settings", label: "Settings", icon: <Settings size={15} /> },
        ],
    };

    return [analytics, administration, devTools, customization, system];
}

const ROLE_COLORS: Record<string, string> = {
    Admin: "#0083C9",
    Dev: "#06b6d4",
    User: "#f59e0b",
};

interface AppSidebarProps { currentPath: string }

export default function AppSidebar({ currentPath }: AppSidebarProps) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const { t } = useTranslation();

    if (!user) return null;

    const sections = getSections(user.role);
    const rc = ROLE_COLORS[user.role] || "#0083C9";

    const handleLogout = async () => {
        await logout();
        navigate("/");
    };

    return (
        <aside style={{
            width: "var(--sidebar-width)",
            height: "100vh",
            position: "fixed",
            left: 0, top: 0,
            display: "flex",
            flexDirection: "column",
            background: "#050508",
            borderRight: "1px solid #1e1e32",
            zIndex: 50,
            overflowY: "auto",
            overflowX: "hidden",
        }}>
            {/* Neon top line */}
            <div style={{
                height: 2,
                background: `linear-gradient(90deg, transparent, ${rc}, ${rc === "#0083C9" ? "#06b6d4" : "#0083C9"}, transparent)`,
                boxShadow: `0 0 12px ${rc}88`,
                flexShrink: 0,
            }} />

            {/* Logo */}
            <div style={{ padding: "16px 14px 12px", flexShrink: 0 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16, marginTop: 8 }}>
                    <img src="/taochi.svg" alt="TAI Logo" style={{ height: "56px", objectFit: "contain", transform: "scale(1.1)" }} />
                </div>
                <div style={{
                    display: "inline-flex", alignItems: "center", gap: 5,
                    background: `${rc}12`, border: `1px solid ${rc}25`,
                    borderRadius: 999, padding: "2px 9px",
                    fontSize: "0.6rem", fontWeight: 700, color: rc,
                    textTransform: "uppercase", letterSpacing: "0.06em",
                }}>
                    <span style={{ width: 5, height: 5, borderRadius: "50%", background: rc, boxShadow: `0 0 6px ${rc}`, display: "inline-block" }} />
                    {t(user.role + ' Dashboard')}
                </div>
            </div>

            {/* Nav */}
            <nav style={{ flex: 1, padding: "4px 8px", overflowY: "auto" }}>
                {sections.map((section, si) => (
                    <div key={si} style={{ marginBottom: 4 }}>
                        {section.title && (
                            <div style={{
                                fontSize: "0.58rem", color: "var(--text-muted)", fontWeight: 700,
                                textTransform: "uppercase", letterSpacing: "0.1em",
                                padding: "10px 10px 5px",
                            }}>
                                {t(section.title)}
                            </div>
                        )}
                        {section.items.map(item => {
                            const isActive = currentPath === item.path || currentPath.startsWith(item.path + "/");
                            return (
                                <button
                                    key={item.path}
                                    className={`nav-item ${isActive ? "active" : ""}`}
                                    onClick={() => navigate(item.path)}
                                    style={{ width: "100%", marginBottom: 1 }}
                                >
                                    <span style={{ opacity: isActive ? 1 : 0.7 }}>{item.icon}</span>
                                    <span style={{ fontSize: "0.8rem" }}>{t(item.label)}</span>
                                </button>
                            );
                        })}
                    </div>
                ))}
            </nav>

            {/* User info + logout */}
            <div style={{ padding: "10px 8px 14px", borderTop: "1px solid #1e1e32", flexShrink: 0 }}>
                <div style={{
                    display: "flex", alignItems: "center", gap: 8, padding: "10px 10px", marginBottom: 6,
                    borderRadius: "var(--radius-sm)", background: "#0d0d14", border: "1px solid #1e1e32"
                }}>
                    <div style={{
                        width: 28, height: 28, borderRadius: "50%",
                        background: `${rc}18`, border: `1px solid ${rc}40`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontFamily: "var(--font-heading)", fontWeight: 800, fontSize: "0.85rem", color: rc,
                    }}>
                        {user.first_name?.[0]?.toUpperCase() || "U"}
                    </div>
                    <div style={{ flex: 1, overflow: "hidden" }}>
                        <div style={{
                            fontSize: "0.8rem", fontWeight: 700, color: "var(--text-primary)",
                            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"
                        }}>
                            {user.first_name} {user.last_name}
                        </div>
                        <div style={{ fontSize: "0.66rem", color: "var(--text-muted)" }}>{user.username}</div>
                    </div>
                </div>
                <button className="nav-item" onClick={handleLogout}
                    style={{ width: "100%", color: "var(--accent-rose)" }}>
                    <LogOut size={14} />
                    <span style={{ fontSize: "0.8rem" }}>Sign Out</span>
                </button>
            </div>
        </aside>
    );
}
