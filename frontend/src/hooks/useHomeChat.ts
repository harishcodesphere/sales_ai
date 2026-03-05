/* ═══════════════════════════════════════════════════
   useHomeChat — state management for the Nova home chat
   Handles sending messages, tracking state, intent routing
   ═══════════════════════════════════════════════════ */

import { useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { sendHomeIntent, type HomeIntentResponse } from "../api/client";

// ── Types ────────────────────────────────────────────────

export interface HomeChatMessage {
    id: string;
    role: "user" | "assistant";
    content: string;
    time: string;
    loading?: boolean;
    intent?: HomeIntentResponse;
    type?: "text" | "nav" | "data" | "chart" | "metric" | "inline" | "system" | "error";
}

// ── Page slug → route path mapping ───────────────────────

function resolvePagePath(slug: string, rolePrefix: string): string {
    const map: Record<string, string> = {
        dashboard: `/${rolePrefix}/overview`,
        overview: `/${rolePrefix}/overview`,
        query: `/${rolePrefix}/query`,
        "query-studio": `/${rolePrefix}/query`,
        reports: `/${rolePrefix}/reports`,
        "my-reports": `/${rolePrefix}/reports`,
        "saved-queries": `/${rolePrefix}/saved-queries`,
        explorer: `/${rolePrefix}/explorer`,
        "data-explorer": `/${rolePrefix}/explorer`,
        schema: `/dev/schema`,
        "sql-editor": `/dev/query-lab`,
        "schema-manager": `/dev/schema`,
        "query-lab": `/dev/query-lab`,
        "agent-monitor": `/dev/agent`,
        logs: `/dev/logs`,
        theme: `/dev/theme`,
        "theme-studio": `/dev/theme`,
        flags: `/dev/flags`,
        settings: `/dev/settings`,
        users: `/admin/users`,
        "user-management": `/admin/users`,
        sessions: `/${rolePrefix}/active-sessions`,
        "active-sessions": `/${rolePrefix}/active-sessions`,
        "login-history": `/${rolePrefix}/login-history`,
        "system-health": `/${rolePrefix}/system-health`,
    };
    return map[slug] || `/${rolePrefix}/${slug}`;
}

function getRolePrefix(role: string): string {
    if (role === "Admin") return "admin";
    if (role === "Dev") return "dev";
    return "user";
}

function formatTime(d: Date): string {
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function msgTypeFromAction(action: string): HomeChatMessage["type"] {
    switch (action) {
        case "navigate_page": return "nav";
        case "show_inline": return "inline";
        case "sql_query": return "data";
        case "show_chart": return "chart";
        case "show_metric": return "metric";
        case "system_action": return "system";
        default: return "text";
    }
}

// ── Hook ─────────────────────────────────────────────────

export function useHomeChat() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [messages, setMessages] = useState<HomeChatMessage[]>([]);
    const [loading, setLoading] = useState(false);
    const [conversationId, setConversationId] = useState<string | undefined>();
    const [inlineView, setInlineView] = useState<string | null>(null); // page slug if showing inline
    const loadingIdRef = useRef<string>("");

    const rolePrefix = getRolePrefix(user?.role || "User");

    const hasMessages = messages.length > 0;

    const sendMessage = useCallback(async (text: string) => {
        if (!text.trim() || loading) return;

        const now = new Date();
        const userMsg: HomeChatMessage = {
            id: `${Date.now()}-u`,
            role: "user",
            content: text.trim(),
            time: formatTime(now),
        };

        const loadingId = `${Date.now()}-loading`;
        loadingIdRef.current = loadingId;
        const loadingMsg: HomeChatMessage = {
            id: loadingId,
            role: "assistant",
            content: "",
            time: formatTime(now),
            loading: true,
        };

        setMessages(prev => [...prev, userMsg, loadingMsg]);
        setLoading(true);

        try {
            const res = await sendHomeIntent(
                text.trim(),
                user?.role || "User",
                conversationId
            );
            setConversationId(res.conversation_id);

            const msgType = msgTypeFromAction(res.action);

            const assistantMsg: HomeChatMessage = {
                id: `${Date.now()}-a`,
                role: "assistant",
                content: res.response_text || res.headline || res.full_answer || "Done.",
                time: formatTime(new Date()),
                intent: res,
                type: msgType,
            };

            setMessages(prev =>
                prev.filter(m => m.id !== loadingIdRef.current).concat(assistantMsg)
            );

            // Handle actions
            if (res.action === "navigate_page" && res.target_page) {
                const path = resolvePagePath(res.target_page, rolePrefix);
                setTimeout(() => navigate(path), 800);
            }

            if (res.action === "show_inline" && res.target_page) {
                setInlineView(res.target_page);
            }

            if (res.action === "system_action" && res.target_page === "logout") {
                // handled by caller
            }

        } catch (err: any) {
            const errMsg: HomeChatMessage = {
                id: `${Date.now()}-err`,
                role: "assistant",
                content: "Sorry, I had trouble processing that. Please try again.",
                time: formatTime(new Date()),
                type: "error",
            };
            setMessages(prev =>
                prev.filter(m => m.id !== loadingIdRef.current).concat(errMsg)
            );
        } finally {
            setLoading(false);
        }
    }, [loading, conversationId, user, rolePrefix, navigate]);

    const clearChat = useCallback(() => {
        setMessages([]);
        setConversationId(undefined);
        setInlineView(null);
    }, []);

    const closeInline = useCallback(() => {
        setInlineView(null);
    }, []);

    return {
        messages,
        loading,
        hasMessages,
        conversationId,
        inlineView,
        sendMessage,
        clearChat,
        closeInline,
        rolePrefix,
    };
}
