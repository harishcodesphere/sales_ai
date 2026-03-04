/* ═══════════════════════════════════════════════════
   TopBar — page title + health indicator + search
   ═══════════════════════════════════════════════════ */

import { motion } from "framer-motion";
import { Bell, Settings, Circle, PanelRightOpen, PanelRightClose } from "lucide-react";
import type { PageId } from "../../types";

const PAGE_TITLES: Record<PageId, string> = {
    overview: "Dashboard Overview",
    query: "AI Query Studio",
    schema: "Schema Explorer",
    sqleditor: "SQL Editor",
    chat: "Chat History",
    dashboard: "Dashboard Builder",
};

interface TopBarProps {
    activePage: PageId;
    dbStatus: "connected" | "slow" | "error";
    copilotOpen: boolean;
    onToggleCopilot: () => void;
}

export default function TopBar({
    activePage,
    dbStatus,
    copilotOpen,
    onToggleCopilot,
}: TopBarProps) {
    const statusColor =
        dbStatus === "connected"
            ? "var(--success)"
            : dbStatus === "slow"
                ? "var(--warning)"
                : "var(--error)";

    return (
        <header
            style={{
                height: "var(--topbar-height)",
                position: "fixed",
                top: 0,
                left: "var(--sidebar-width)",
                right: copilotOpen ? "var(--copilot-width)" : 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 28px",
                background: "rgba(15, 23, 42, 0.5)",
                borderBottom: "1px solid var(--border-color)",
                backdropFilter: "blur(24px)",
                WebkitBackdropFilter: "blur(24px)",
                zIndex: 40,
                transition: "right 0.3s ease",
            }}
        >
            {/* Left — title */}
            <div>
                <h1
                    style={{
                        fontFamily: "var(--font-heading)",
                        fontWeight: 700,
                        fontSize: "1.15rem",
                        color: "var(--text-primary)",
                    }}
                >
                    {PAGE_TITLES[activePage]}
                </h1>
            </div>

            {/* Right — controls */}
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                {/* Health badge */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "5px 14px",
                        borderRadius: "999px",
                        background:
                            dbStatus === "connected"
                                ? "var(--success-bg)"
                                : dbStatus === "slow"
                                    ? "var(--warning-bg)"
                                    : "var(--error-bg)",
                        fontSize: "0.75rem",
                        fontWeight: 600,
                        color: statusColor,
                    }}
                >
                    <Circle size={6} fill={statusColor} color={statusColor} />
                    {dbStatus === "connected" ? "Live" : dbStatus === "slow" ? "Slow" : "Error"}
                </motion.div>

                <button className="btn-ghost" style={{ padding: "8px" }}>
                    <Bell size={16} />
                </button>
                <button className="btn-ghost" style={{ padding: "8px" }}>
                    <Settings size={16} />
                </button>

                {/* Copilot toggle */}
                <button
                    className="btn-ghost"
                    onClick={onToggleCopilot}
                    style={{
                        padding: "8px",
                        color: copilotOpen ? "var(--accent-primary)" : "var(--text-secondary)",
                    }}
                    title={copilotOpen ? "Close Copilot" : "Open Copilot"}
                >
                    {copilotOpen ? <PanelRightClose size={16} /> : <PanelRightOpen size={16} />}
                </button>
            </div>
        </header>
    );
}
