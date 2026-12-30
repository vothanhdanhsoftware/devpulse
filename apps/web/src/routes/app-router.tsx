import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Spin } from '../components/ui';
import { ROUTES } from '../configs';
import { MainLayout } from '../layouts/main-layout';
import { GuestRoute } from './guest-route';
import { ProtectedRoute } from './protected-route';

const LandingPage = lazy(() =>
  import('../pages/landing/landing-page').then((m) => ({ default: m.LandingPage })),
);
const TermsPage = lazy(() =>
  import('../pages/legal/terms-page').then((m) => ({ default: m.TermsPage })),
);
const PrivacyPage = lazy(() =>
  import('../pages/legal/privacy-page').then((m) => ({ default: m.PrivacyPage })),
);
const LoginPage = lazy(() =>
  import('../pages/auth/login-page').then((m) => ({ default: m.LoginPage })),
);
const RegisterPage = lazy(() =>
  import('../pages/auth/register-page').then((m) => ({ default: m.RegisterPage })),
);
const ForgotPasswordPage = lazy(() =>
  import('../pages/auth/forgot-password-page').then((m) => ({
    default: m.ForgotPasswordPage,
  })),
);
const ResetPasswordPage = lazy(() =>
  import('../pages/auth/reset-password-page').then((m) => ({
    default: m.ResetPasswordPage,
  })),
);
const GithubCallbackPage = lazy(() =>
  import('../pages/auth/github-callback-page').then((m) => ({
    default: m.GithubCallbackPage,
  })),
);
const AcceptInvitePage = lazy(() =>
  import('../pages/workspace/accept-invite-page').then((m) => ({
    default: m.AcceptInvitePage,
  })),
);
const NotFoundPage = lazy(() =>
  import('../pages/error/not-found-page').then((m) => ({ default: m.NotFoundPage })),
);

// Sidebar pages (lazy-loaded per route so heavy chunks like ECharts only load when needed)
const OverviewPage = lazy(() =>
  import('../pages/dashboard/overview-page').then((m) => ({ default: m.OverviewPage })),
);
const ProjectsPage = lazy(() =>
  import('../pages/project/projects-page').then((m) => ({ default: m.ProjectsPage })),
);
const ApiKeysPage = lazy(() =>
  import('../pages/api-key/api-keys-page').then((m) => ({ default: m.ApiKeysPage })),
);
const MonitorsPage = lazy(() =>
  import('../pages/monitor/monitors-page').then((m) => ({ default: m.MonitorsPage })),
);
const IncidentsPage = lazy(() =>
  import('../pages/incident/incidents-page').then((m) => ({ default: m.IncidentsPage })),
);
const AlertRulesPage = lazy(() =>
  import('../pages/alert-rule/alert-rules-page').then((m) => ({
    default: m.AlertRulesPage,
  })),
);
const TelemetryPage = lazy(() =>
  import('../pages/telemetry/telemetry-page').then((m) => ({ default: m.TelemetryPage })),
);
const ProfilePage = lazy(() =>
  import('../pages/profile/profile-page').then((m) => ({ default: m.ProfilePage })),
);
const WorkspaceMembersPage = lazy(() =>
  import('../pages/workspace/workspace-members-page').then((m) => ({
    default: m.WorkspaceMembersPage,
  })),
);

function FullPageFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-layout">
      <Spin size="large" />
    </div>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<FullPageFallback />}>
        <Routes>
          <Route element={<GuestRoute />}>
            <Route path={ROUTES.LOGIN} element={<LoginPage />} />
            <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
            <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
            <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path={ROUTES.DASHBOARD} element={<OverviewPage />} />
              <Route path={ROUTES.PROJECTS} element={<ProjectsPage />} />
              <Route path={ROUTES.API_KEYS} element={<ApiKeysPage />} />
              <Route path={ROUTES.MONITORS} element={<MonitorsPage />} />
              <Route path={ROUTES.INCIDENTS} element={<IncidentsPage />} />
              <Route path={ROUTES.ALERT_RULES} element={<AlertRulesPage />} />
              <Route path={ROUTES.TELEMETRY} element={<TelemetryPage />} />
              <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
              <Route path={ROUTES.WORKSPACE_MEMBERS} element={<WorkspaceMembersPage />} />
            </Route>
          </Route>

          <Route path={ROUTES.HOME} element={<LandingPage />} />
          <Route path={ROUTES.TERMS} element={<TermsPage />} />
          <Route path={ROUTES.PRIVACY} element={<PrivacyPage />} />
          <Route path={ROUTES.GITHUB_CALLBACK} element={<GithubCallbackPage />} />
          <Route path={ROUTES.INVITE} element={<AcceptInvitePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
