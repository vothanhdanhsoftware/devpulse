import type { dashboardVi } from '../vi/dashboard';

export const dashboardEn: Record<keyof typeof dashboardVi, string> = {
  'dashboard.greeting': 'Welcome back',
  'dashboard.currentWorkspace': 'Current workspace',
  'dashboard.manageMembers': 'Manage members',
  'dashboard.stat.activeMonitors': 'Active Monitors',
  'dashboard.stat.overallUptime': 'Overall Uptime (24h)',
  'dashboard.stat.openIncidents': 'Open Incidents',
  'dashboard.stat.avgResponseTime': 'Avg Response Time',
  'dashboard.defaultEnvsTitle': 'Default Environments per Project (Week 4)',
  'dashboard.roadmapNote':
    'Week 3 (Auth, Workspace & Member RBAC) is complete. Next up (Week 4): Project, Environment & API Key Management.',
};
