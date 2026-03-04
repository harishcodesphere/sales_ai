/* ═══════════════════════════════════════════════════
   TypeScript interfaces for the SAP AI Agent Dashboard
   ═══════════════════════════════════════════════════ */

// ── API Response Types ───────────────────────────

export interface ChatResponse {
  conversation_id: string;
  intent: string;
  needs_sql: boolean;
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
  data_quality_note?: string;
  suggested_viz?: string;
  viz_x_axis?: string;
  viz_y_axis?: string;
  viz_title?: string;
  viz_subtitle?: string;
  chat_response?: string;
  suggested_queries: string[];
  error_message?: string;
  steps: string[];
  tables_used: string[];
}

export interface SQLExecuteResponse {
  rows: Record<string, unknown>[];
  columns: string[];
  row_count: number;
  execution_ms: number;
  suggested_viz: string;
  error?: string;
}

export interface TableInfo {
  table_name: string;
  row_count: number;
  size_bytes: number;
}

export interface ColumnInfo {
  column_name: string;
  data_type: string;
  character_maximum_length?: number;
  numeric_precision?: number;
  is_nullable: string;
  column_default?: string;
  is_primary_key: boolean;
}

export interface SchemaResponse {
  schema_name: string;
  table_count: number;
  tables: TableInfo[];
}

export interface TableDetailResponse {
  table_name: string;
  columns: ColumnInfo[];
  sample_rows: Record<string, unknown>[];
  sample_columns: string[];
  row_count: number;
}

export interface OverviewResponse {
  table_count: number;
  total_rows: number;
  database_size: string;
  schema_name: string;
  connection_status: string;
  top_tables: { table_name: string; row_count: number }[];
}

export interface SuggestionResponse {
  suggestions: string[];
}

export interface HealthResponse {
  status: string;
  db_connected: boolean;
  schema_loaded: boolean;
  version: string;
  error?: string;
}

// ── Internal App Types ───────────────────────────

export type PageId =
  | "overview"
  | "query"
  | "schema"
  | "sqleditor"
  | "chat"
  | "dashboard";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  response?: ChatResponse;
}

export interface DashboardWidget {
  id: string;
  title: string;
  type: "metric" | "bar" | "pie" | "line" | "table";
  sql?: string;
  data?: Record<string, unknown>[];
  columns?: string[];
  refreshInterval?: number;
  config?: Record<string, unknown>;
}

export interface QueryHistoryItem {
  id: string;
  sql: string;
  timestamp: string;
  row_count: number;
  execution_ms: number;
}
