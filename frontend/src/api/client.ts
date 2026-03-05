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

// ── Home Intent (Nova Home Screen) ───────────────

export interface HomeIntentResponse {
    conversation_id: string;
    action: string;
    target_page?: string;
    query_intent?: string;
    response_text: string;
    confidence: number;
    follow_ups: string[];
    execution_ms: number;
    sql_query?: string;
    sql_explanation?: string;
    sql_rows?: Record<string, unknown>[];
    sql_columns?: string[];
    sql_row_count: number;
    sql_execution_ms: number;
    headline?: string;
    full_answer?: string;
    key_insights: string[];
    follow_up_questions: string[];
    suggested_viz?: string;
    viz_x_axis?: string;
    viz_y_axis?: string;
    viz_title?: string;
    viz_subtitle?: string;
    chat_response?: string;
    error_message?: string;
}

export async function sendHomeIntent(
    message: string,
    userRole: string,
    conversationId?: string,
    history?: Record<string, unknown>[]
): Promise<HomeIntentResponse> {
    const { data } = await api.post<HomeIntentResponse>("/api/home/intent", {
        message,
        user_role: userRole,
        conversation_id: conversationId,
        history: history ?? [],
    });
    return data;
}

export default api;
