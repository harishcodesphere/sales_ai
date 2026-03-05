/* ═══════════════════════════════════════════════════
   InlinePageView — Renders page content INSIDE the chat.
   Shows a page component inline with a "Back to Chat" bar.
   ═══════════════════════════════════════════════════ */

import { lazy, Suspense } from "react";
import { ArrowLeft, X } from "lucide-react";
import { motion } from "framer-motion";

// Lazy load page components for inline rendering
const INLINE_PAGES: Record<string, React.LazyExoticComponent<React.ComponentType>> = {
    dashboard: lazy(() => import("../../pages/shared/DashboardOverview")),
    query: lazy(() => import("../Pages/QueryStudioPage")),
    reports: lazy(() => import("../../pages/user/MyReports")),
    "saved-queries": lazy(() => import("../../pages/user/SavedQueries")),
    explorer: lazy(() => import("../Pages/DataExplorerPage")),
    "schema-manager": lazy(() => import("../Pages/SchemaPage")),
    "query-lab": lazy(() => import("../Pages/SQLEditorPage")),
    users: lazy(() => import("../../pages/admin/UserManagement")),
    sessions: lazy(() => import("../../pages/admin/ActiveSessions")),
    "login-history": lazy(() => import("../../pages/admin/LoginHistory")),
    "system-health": lazy(() => import("../../pages/admin/SystemHealth")),
    settings: lazy(() => import("../Pages/SettingsPage")),
};

const PAGE_LABELS: Record<string, string> = {
    dashboard: "Dashboard Overview",
    query: "AI Query Studio",
    reports: "My Reports",
    "saved-queries": "Saved Queries",
    explorer: "Data Explorer",
    "schema-manager": "Schema Manager",
    "query-lab": "Query Lab",
    users: "User Management",
    sessions: "Active Sessions",
    "login-history": "Login History",
    "system-health": "System Health",
    settings: "Settings",
};

interface Props {
    pageSlug: string;
    onClose: () => void;
}

export default function InlinePageView({ pageSlug, onClose }: Props) {
    const PageComponent = INLINE_PAGES[pageSlug];
    const label = PAGE_LABELS[pageSlug] || pageSlug;

    if (!PageComponent) {
        return (
            <div style={{ padding: 40, textAlign: "center", color: "var(--text-muted)" }}>
                <p>Page "{pageSlug}" is not available for inline viewing.</p>
                <button onClick={onClose} style={backBtnStyle}>
                    <ArrowLeft size={14} /> Back to Chat
                </button>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.25 }}
            style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
            }}
        >
            {/* Sticky back bar */}
            <div style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 24px",
                borderBottom: "1px solid var(--border)",
                background: "var(--bg-secondary)",
                flexShrink: 0,
            }}>
                <button onClick={onClose} style={backBtnStyle}>
                    <ArrowLeft size={14} />
                    Back to Chat
                </button>
                <div style={{
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    color: "var(--text-primary)",
                }}>
                    {label}
                </div>
                <button
                    onClick={onClose}
                    style={{
                        background: "none",
                        border: "1px solid var(--border)",
                        borderRadius: 6,
                        padding: "4px 8px",
                        cursor: "pointer",
                        color: "var(--text-muted)",
                        display: "flex",
                        alignItems: "center",
                    }}
                >
                    <X size={14} />
                </button>
            </div>

            {/* Page content */}
            <div style={{ flex: 1, overflowY: "auto", padding: "16px" }}>
                <Suspense fallback={
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 200 }}>
                        <div className="spinner spinner-lg" />
                    </div>
                }>
                    <PageComponent />
                </Suspense>
            </div>
        </motion.div>
    );
}

const backBtnStyle: React.CSSProperties = {
    background: "none",
    border: "1px solid var(--border)",
    borderRadius: 8,
    padding: "6px 14px",
    cursor: "pointer",
    color: "var(--accent-blue, #06b6d4)",
    fontSize: "0.78rem",
    fontWeight: 600,
    display: "flex",
    alignItems: "center",
    gap: 6,
    fontFamily: "inherit",
    transition: "all 0.15s",
};
