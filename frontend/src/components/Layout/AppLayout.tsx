/* ═══════════════════════════════════════════════════
   AppLayout — authenticated shell: sidebar + topbar + outlet
   Collapsible sidebar support
   ═══════════════════════════════════════════════════ */

import { useState } from "react";
import { useLocation } from "react-router-dom";
import { Outlet } from "react-router-dom";
import AppSidebar from "./AppSidebar";
import AppTopBar from "./AppTopBar";
import { useAuth } from "../../contexts/AuthContext";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

export default function AppLayout() {
    const { user } = useAuth();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(true);

    if (!user) return null;

    return (
        <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg-primary)" }}>
            {/* Sidebar */}
            <div
                style={{
                    width: sidebarOpen ? "var(--sidebar-width)" : "0px",
                    flexShrink: 0,
                    transition: "width 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                    overflow: "hidden",
                }}
            >
                <AppSidebar currentPath={location.pathname} />
            </div>

            {/* Toggle button — floats on the edge of the sidebar */}
            <button
                onClick={() => setSidebarOpen(prev => !prev)}
                title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
                style={{
                    position: "fixed",
                    top: "50%",
                    left: sidebarOpen ? "calc(var(--sidebar-width) - 12px)" : "4px",
                    transform: "translateY(-50%)",
                    zIndex: 60,
                    width: 24,
                    height: 48,
                    borderRadius: sidebarOpen ? "0 6px 6px 0" : "6px",
                    background: "var(--bg-card)",
                    border: "1px solid var(--border)",
                    borderLeft: sidebarOpen ? "none" : undefined,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "var(--text-muted)",
                    transition: "left 0.25s cubic-bezier(0.4, 0, 0.2, 1), color 0.15s",
                    padding: 0,
                }}
                onMouseEnter={e => { e.currentTarget.style.color = "var(--text-primary)"; e.currentTarget.style.background = "var(--bg-secondary)"; }}
                onMouseLeave={e => { e.currentTarget.style.color = "var(--text-muted)"; e.currentTarget.style.background = "var(--bg-card)"; }}
            >
                {sidebarOpen ? <PanelLeftClose size={13} /> : <PanelLeftOpen size={13} />}
            </button>

            {/* Main area */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, transition: "all 0.25s ease" }}>
                {/* Top bar */}
                <AppTopBar />

                {/* Page content */}
                <main
                    style={{
                        marginTop: "var(--topbar-height)",
                        flex: 1,
                        padding: "24px",
                        minHeight: "calc(100vh - var(--topbar-height))",
                    }}
                >
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

