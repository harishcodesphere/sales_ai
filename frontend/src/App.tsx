/* ═══════════════════════════════════════════════════
   App.tsx — root router with role-based routing
   Landing → Login → Role Dashboards
   ═══════════════════════════════════════════════════ */

import { lazy, Suspense } from "react";
import "./i18n";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import AppLayout from "./components/Layout/AppLayout";

// ── Pages (lazy-loaded) ───────────────────────────────────

const LandingPage = lazy(() => import("./pages/LandingPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const DashboardOverview = lazy(() => import("./pages/shared/DashboardOverview"));

// Shared pages across roles
const QueryStudioPage = lazy(() => import("./components/Pages/QueryStudioPage"));
const SchemaPage = lazy(() => import("./components/Pages/SchemaPage"));
const SQLEditorPage = lazy(() => import("./components/Pages/SQLEditorPage"));
const DataExplorerPage = lazy(() => import("./components/Pages/DataExplorerPage"));

// User pages
const MyReports = lazy(() => import("./pages/user/MyReports"));
const SavedQueries = lazy(() => import("./pages/user/SavedQueries"));
const FeedbackPage = lazy(() => import("./pages/user/FeedbackPage"));

// Admin/Dev pages
const UserManagement = lazy(() => import("./pages/admin/UserManagement"));
const ActiveSessions = lazy(() => import("./pages/admin/ActiveSessions"));
const LoginHistory = lazy(() => import("./pages/admin/LoginHistory"));
const SystemHealth = lazy(() => import("./pages/admin/SystemHealth"));

const FeatureFlags = lazy(() => import("./pages/dev/FeatureFlags"));
const ApiExplorerPage = lazy(() => import("./components/Pages/ApiExplorerPage"));
const ThemeStudioPage = lazy(() => import("./components/Pages/ThemeStudioPage"));
const WidgetBuilderPage = lazy(() => import("./components/Pages/WidgetBuilderPage"));
const DashboardConfigPage = lazy(() => import("./components/Pages/DashboardConfigPage"));
const SettingsPage = lazy(() => import("./components/Pages/SettingsPage"));

// New WOW Admin Pages
const RoleBasedAccess = lazy(() => import("./pages/admin/RoleBasedAccess"));
const DataSources = lazy(() => import("./pages/admin/DataSources"));
const ApiKeys = lazy(() => import("./pages/admin/ApiKeys"));
const UsageAnalytics = lazy(() => import("./pages/admin/UsageAnalytics"));
const AuditLogs = lazy(() => import("./pages/admin/AuditLogs"));
const SecurityConsole = lazy(() => import("./pages/admin/SecurityConsole"));
const ModelTuning = lazy(() => import("./pages/admin/ModelTuning"));
const PromptLab = lazy(() => import("./pages/admin/PromptLab"));
const EmbeddingsData = lazy(() => import("./pages/admin/EmbeddingsData"));
const BillingInvoices = lazy(() => import("./pages/admin/BillingInvoices"));
const IntegrationHub = lazy(() => import("./pages/admin/IntegrationHub"));
const NotificationCenter = lazy(() => import("./pages/admin/NotificationCenter"));
const GlobalSettings = lazy(() => import("./pages/admin/GlobalSettings"));
const CustomWorkflows = lazy(() => import("./pages/admin/CustomWorkflows"));
const HomeChatScreen = lazy(() => import("./pages/HomeChatScreen"));

// ── Loading fallback ──────────────────────────────────────

function PageLoader() {
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      height: "60vh",
      flexDirection: "column",
      gap: 12,
    }}>
      <div className="spinner spinner-lg" />
      <span style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>Loading…</span>
    </div>
  );
}

// ── Protected route ───────────────────────────────────────

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function RequireRole({
  children,
  roles,
}: {
  children: React.ReactNode;
  roles: string[];
}) {
  const { user } = useAuth();
  if (!user || !roles.includes(user.role)) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

// ── Role redirect on / ────────────────────────────────────

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/" replace />;
  return <Navigate to="/home" replace />;
}

// ── App ───────────────────────────────────────────────────

function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* ── Nova Home (full screen, NO sidebar) ── */}
        <Route path="/home" element={<RequireAuth><HomeChatScreen /></RequireAuth>} />

        {/* Redirect /dashboard → /home */}
        <Route path="/dashboard" element={<RequireAuth><RootRedirect /></RequireAuth>} />

        {/* ── User Dashboard ─────────────────────── */}
        <Route path="/user" element={<RequireRole roles={["User", "Admin", "Dev"]}><AppLayout /></RequireRole>}>
          <Route index element={<Navigate to="/user/overview" replace />} />
          <Route path="dashboard" element={<DashboardOverview />} />
          <Route path="overview" element={<DashboardOverview />} />
          <Route path="query" element={<QueryStudioPage />} />
          <Route path="reports" element={<MyReports />} />
          <Route path="saved-queries" element={<SavedQueries />} />
          <Route path="feedback" element={<FeedbackPage />} />
        </Route>

        {/* ── Admin Dashboard ────────────────────── */}
        <Route path="/admin" element={<RequireRole roles={["Admin"]}><AppLayout /></RequireRole>}>
          <Route index element={<Navigate to="/admin/overview" replace />} />
          <Route path="overview" element={<DashboardOverview />} />
          <Route path="query" element={<QueryStudioPage />} />
          <Route path="explorer" element={<DataExplorerPage />} />
          <Route path="reports" element={<MyReports />} />
          <Route path="saved-queries" element={<SavedQueries />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="active-sessions" element={<ActiveSessions />} />
          <Route path="login-history" element={<LoginHistory />} />
          <Route path="system-health" element={<SystemHealth />} />
          <Route path="rbac" element={<RoleBasedAccess />} />
          <Route path="data-sources" element={<DataSources />} />
          <Route path="api-keys" element={<ApiKeys />} />
          <Route path="analytics" element={<UsageAnalytics />} />
          <Route path="audit-logs" element={<AuditLogs />} />
          <Route path="security" element={<SecurityConsole />} />
          <Route path="model-tuning" element={<ModelTuning />} />
          <Route path="prompt-lab" element={<PromptLab />} />
          <Route path="embeddings" element={<EmbeddingsData />} />
          <Route path="billing" element={<BillingInvoices />} />
          <Route path="integrations" element={<IntegrationHub />} />
          <Route path="notifications" element={<NotificationCenter />} />
          <Route path="global-settings" element={<GlobalSettings />} />
          <Route path="workflows" element={<CustomWorkflows />} />
        </Route>

        {/* ── Dev Dashboard ──────────────────────── */}
        <Route path="/dev" element={<RequireRole roles={["Dev"]}><AppLayout /></RequireRole>}>
          <Route index element={<Navigate to="/dev/overview" replace />} />
          <Route path="overview" element={<DashboardOverview />} />
          <Route path="query" element={<QueryStudioPage />} />
          <Route path="explorer" element={<DataExplorerPage />} />
          <Route path="reports" element={<MyReports />} />
          <Route path="saved-queries" element={<SavedQueries />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="active-sessions" element={<ActiveSessions />} />
          <Route path="login-history" element={<LoginHistory />} />
          <Route path="system-health" element={<SystemHealth />} />
          <Route path="schema" element={<SchemaPage />} />
          <Route path="query-lab" element={<SQLEditorPage />} />
          <Route path="agent" element={<SystemHealth />} />
          <Route path="logs" element={<LoginHistory />} />
          <Route path="api" element={<ApiExplorerPage />} />
          <Route path="theme" element={<ThemeStudioPage />} />
          <Route path="widgets" element={<WidgetBuilderPage />} />
          <Route path="dashboard-config" element={<DashboardConfigPage />} />
          <Route path="flags" element={<FeatureFlags />} />
          <Route path="db-console" element={<SQLEditorPage />} />
          <Route path="performance" element={<SystemHealth />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
