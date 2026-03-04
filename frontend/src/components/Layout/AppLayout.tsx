/* ═══════════════════════════════════════════════════
   AppLayout — authenticated shell: sidebar + topbar + outlet
   ═══════════════════════════════════════════════════ */

import { useLocation } from "react-router-dom";
import { Outlet } from "react-router-dom";
import AppSidebar from "./AppSidebar";
import AppTopBar from "./AppTopBar";
import FloatingChatBot from "../ChatBot/FloatingChatBot";
import { useAuth } from "../../contexts/AuthContext";

export default function AppLayout() {
    const { user } = useAuth();
    const location = useLocation();

    if (!user) return null;

    return (
        <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg-primary)" }}>
            {/* Sidebar */}
            <AppSidebar currentPath={location.pathname} />

            {/* Main area */}
            <div style={{ paddingLeft: "var(--sidebar-width)", flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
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

            {/* Floating chatbot — shown for all roles */}
            <FloatingChatBot />
        </div>
    );
}
