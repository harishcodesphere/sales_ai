/* ═══════════════════════════════════════════════════
   Sidebar — main navigation with glassmorphism
   ═══════════════════════════════════════════════════ */

import { motion } from "framer-motion";
import {
    LayoutDashboard,
    Search,
    Database,
    Code2,
    MessageSquare,
    LayoutGrid,
    Circle,
} from "lucide-react";
import type { PageId } from "../../types";

interface SidebarProps {
    activePage: PageId;
    onNavigate: (page: PageId) => void;
    dbStatus: "connected" | "slow" | "error";
}

const NAV_ITEMS: { id: PageId; label: string; icon: React.ReactNode }[] = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard size={18} /> },
    { id: "query", label: "AI Query Studio", icon: <Search size={18} /> },
    { id: "schema", label: "Schema Explorer", icon: <Database size={18} /> },
    { id: "sqleditor", label: "SQL Editor", icon: <Code2 size={18} /> },
    { id: "chat", label: "Chat History", icon: <MessageSquare size={18} /> },
    { id: "dashboard", label: "Dashboard Builder", icon: <LayoutGrid size={18} /> },
];

export default function Sidebar({ activePage, onNavigate, dbStatus }: SidebarProps) {
    const statusColor =
        dbStatus === "connected"
            ? "var(--success)"
            : dbStatus === "slow"
                ? "var(--warning)"
                : "var(--error)";

    return (
        <aside
            style={{
                width: "var(--sidebar-width)",
                height: "100vh",
                position: "fixed",
                left: 0,
                top: 0,
                display: "flex",
                flexDirection: "column",
                background: "rgba(15, 23, 42, 0.65)",
                borderRight: "1px solid var(--border-color)",
                backdropFilter: "blur(24px)",
                WebkitBackdropFilter: "blur(24px)",
                zIndex: 50,
                padding: "0",
            }}
        >
            {/* Logo */}
            <div
                style={{
                    padding: "20px 20px 18px",
                    borderBottom: "1px solid var(--border-color)",
                }}
            >
                <div style={{ display: "flex", alignItems: "center", gap: "10px", justifyContent: "center", marginBottom: 8, marginTop: 4 }}>
                    <img src="/taochi.svg" alt="TAI Logo" style={{ height: "46px", objectFit: "contain" }} />
                </div>
            </div>

            {/* Nav Items */}
            <nav style={{ flex: 1, padding: "12px 10px", overflowY: "auto" }}>
                <div
                    style={{
                        fontSize: "0.68rem",
                        color: "var(--text-tertiary)",
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                        padding: "8px 12px 6px",
                        fontWeight: 600,
                    }}
                >
                    Navigation
                </div>
                {NAV_ITEMS.map((item) => {
                    const isActive = activePage === item.id;
                    return (
                        <motion.button
                            key={item.id}
                            whileHover={{ x: 4 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => onNavigate(item.id)}
                            style={{
                                width: "100%",
                                display: "flex",
                                alignItems: "center",
                                gap: "10px",
                                padding: "10px 14px",
                                marginBottom: "2px",
                                borderRadius: "var(--radius-sm)",
                                border: "none",
                                cursor: "pointer",
                                fontSize: "0.88rem",
                                fontWeight: isActive ? 600 : 400,
                                fontFamily: "var(--font-body)",
                                color: isActive ? "white" : "var(--text-secondary)",
                                background: isActive
                                    ? "var(--accent-gradient)"
                                    : "transparent",
                                boxShadow: isActive
                                    ? "var(--shadow-glow)"
                                    : "none",
                                transition: "all 0.2s ease",
                            }}
                        >
                            {item.icon}
                            {item.label}
                        </motion.button>
                    );
                })}
            </nav>

            {/* DB Status Footer */}
            <div
                style={{
                    padding: "16px 20px",
                    borderTop: "1px solid var(--border-color)",
                }}
            >
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        fontSize: "0.78rem",
                        color: "var(--text-secondary)",
                    }}
                >
                    <Circle size={8} fill={statusColor} color={statusColor} />
                    <span>Database</span>
                    <span style={{ color: statusColor, fontWeight: 600, marginLeft: "auto" }}>
                        {dbStatus === "connected"
                            ? "Connected"
                            : dbStatus === "slow"
                                ? "Slow"
                                : "Disconnected"}
                    </span>
                </div>
                <div
                    style={{
                        fontSize: "0.7rem",
                        color: "var(--text-tertiary)",
                        marginTop: "4px",
                    }}
                >
                    sap_sap • stagging_db
                </div>
            </div>
        </aside>
    );
}
