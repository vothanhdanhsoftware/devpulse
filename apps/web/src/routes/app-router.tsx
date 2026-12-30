import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ROUTES } from '../configs';
import { MainLayout } from '../layouts/main-layout';
import { AlertRulesPage } from '../pages/alert-rule/alert-rules-page';
import { ApiKeysPage } from '../pages/api-key/api-keys-page';
import { ForgotPasswordPage } from '../pages/auth/forgot-password-page';
import { GithubCallbackPage } from '../pages/auth/github-callback-page';
import { LoginPage } from '../pages/auth/login-page';
import { RegisterPage } from '../pages/auth/register-page';
import { ResetPasswordPage } from '../pages/auth/reset-password-page';
import { OverviewPage } from '../pages/dashboard/overview-page';
import { NotFoundPage } from '../pages/error/not-found-page';
import { IncidentsPage } from '../pages/incident/incidents-page';
import { LandingPage } from '../pages/landing/landing-page';
import { MonitorsPage } from '../pages/monitor/monitors-page';
import { ProfilePage } from '../pages/profile/profile-page';
import { ProjectsPage } from '../pages/project/projects-page';
import { TelemetryPage } from '../pages/telemetry/telemetry-page';
import { AcceptInvitePage } from '../pages/workspace/accept-invite-page';
import { WorkspaceMembersPage } from '../pages/workspace/workspace-members-page';
import { GuestRoute } from './guest-route';
import { ProtectedRoute } from './protected-route';

export function AppRouter() {
  return (
    <BrowserRouter>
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
        <Route path={ROUTES.GITHUB_CALLBACK} element={<GithubCallbackPage />} />
        <Route path={ROUTES.INVITE} element={<AcceptInvitePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
