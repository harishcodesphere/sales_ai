/* ═══════════════════════════════════════════════════
   Axios API client — all backend calls go through here.
   Automatically injects Authorization header from localStorage.
   ═══════════════════════════════════════════════════ */

import axios from "axios";
import type {
    ChatResponse,
    SQLExecuteResponse,
    SchemaResponse,
    TableDetailResponse,
    OverviewResponse,
    SuggestionResponse,
    HealthResponse,
} from "../types";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "",
    timeout: 90_000,
    headers: { "Content-Type": "application/json" },
});

// Inject auth token on every request
api.interceptors.request.use(config => {
    const stored = localStorage.getItem("tai_auth_user");
    if (stored) {
        try {
            const u = JSON.parse(stored);
            if (u?.token) {
                config.headers = config.headers || {};
                config.headers["Authorization"] = `Bearer ${u.token}`;
            }
        } catch { /* skip */ }
    }
    return config;
});

// Redirect to login on 401
api.interceptors.response.use(
    res => res,
    err => {
        if (err.response?.status === 401) {
            localStorage.removeItem("tai_auth_user");
            localStorage.removeItem("tai_auth_token");
            window.location.href = "/login";
        }
        return Promise.reject(err);
    }
);

// ── Chat (AI agent pipeline) ─────────────────────

export async function sendChatMessage(
    message: string,
    conversationId?: string,
    history?: Record<string, unknown>[]
): Promise<ChatResponse> {
    const { data } = await api.post<ChatResponse>("/api/chat", {
        message,
        conversation_id: conversationId,
        history: history ?? [],
    });
    return data;
}

// ── Direct SQL execution ─────────────────────────

export async function executeSQL(
    sql: string,
    vizHint?: string
): Promise<SQLExecuteResponse> {
    const { data } = await api.post<SQLExecuteResponse>("/api/sql/execute", {
        sql,
        visualization_hint: vizHint,
    });
    return data;
}

// ── Schema ───────────────────────────────────────

export async function fetchSchema(): Promise<SchemaResponse> {
    const { data } = await api.get<SchemaResponse>("/api/schema");
    return data;
}

export async function fetchTableDetail(
    tableName: string
): Promise<TableDetailResponse> {
    const { data } = await api.get<TableDetailResponse>(
        `/api/schema/tables/${tableName}`
    );
    return data;
}

export async function fetchTableSample(tableName: string) {
    const { data } = await api.get(`/api/schema/tables/${tableName}/sample`);
    return data;
}

// ── Dashboard overview ───────────────────────────

export async function fetchOverview(): Promise<OverviewResponse> {
    const { data } = await api.get<OverviewResponse>("/api/dashboard/overview");
    return data;
}

// ── Suggestions ──────────────────────────────────

export async function fetchSuggestions(): Promise<SuggestionResponse> {
    const { data } = await api.get<SuggestionResponse>("/api/suggestions");
    return data;
}

// ── Health ───────────────────────────────────────

export async function fetchHealth(): Promise<HealthResponse> {
    const { data } = await api.get<HealthResponse>("/health");
    return data;
}

export default api;
