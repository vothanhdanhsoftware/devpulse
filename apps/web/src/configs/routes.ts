export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  WORKSPACE_MEMBERS: '/workspaces/members',
  PROJECTS: '/projects',
  API_KEYS: '/api-keys',
  MONITORS: '/monitors',
  INCIDENTS: '/incidents',
  ALERT_RULES: '/alert-rules',
  TELEMETRY: '/telemetry',
  INVITE: '/invite/:token',
} as const;
