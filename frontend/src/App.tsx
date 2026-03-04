/* ═══════════════════════════════════════════════════
   App.tsx — root router with role-based routing
   Landing → Login → Role Dashboards
   ═══════════════════════════════════════════════════ */

import { lazy, Suspense } from "react";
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

// Admin/Dev pages
const UserManagement = lazy(() => import("./pages/admin/UserManagement"));
const ActiveSessions = lazy(() => import("./pages/admin/ActiveSessions"));
const LoginHistory = lazy(() => import("./pages/admin/LoginHistory"));
const SystemHealth = lazy(() => import("./pages/admin/SystemHealth"));

// Dev-only pages
const FeatureFlags = lazy(() => import("./pages/dev/FeatureFlags"));
const ApiExplorerPage = lazy(() => import("./components/Pages/ApiExplorerPage"));
const ThemeStudioPage = lazy(() => import("./components/Pages/ThemeStudioPage"));
const WidgetBuilderPage = lazy(() => import("./components/Pages/WidgetBuilderPage"));
const DashboardConfigPage = lazy(() => import("./components/Pages/DashboardConfigPage"));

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
  if (user.role === "Admin") return <Navigate to="/admin/overview" replace />;
  if (user.role === "Dev") return <Navigate to="/dev/overview" replace />;
  return <Navigate to="/user/dashboard" replace />;
}

// ── App ───────────────────────────────────────────────────

function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Redirect /dashboard → role-based */}
        <Route path="/dashboard" element={<RequireAuth><RootRedirect /></RequireAuth>} />

        {/* ── User Dashboard ─────────────────────── */}
        <Route path="/user" element={<RequireRole roles={["User", "Admin", "Dev"]}><AppLayout /></RequireRole>}>
          <Route index element={<Navigate to="/user/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardOverview />} />
          <Route path="query" element={<QueryStudioPage />} />
          <Route path="reports" element={<MyReports />} />
          <Route path="saved-queries" element={<SavedQueries />} />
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
          <Route path="settings" element={<DataExplorerPage />} />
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
