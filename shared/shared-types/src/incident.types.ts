import type { IncidentStatus } from './monitor.types';
import type { EnvironmentType } from './project.types';

export interface IncidentItem {
  id: string;
  monitorId: string;
  monitorName: string;
  monitorUrl: string;
  projectId: string;
  projectName: string;
  environmentId: string;
  environmentName: string;
  environmentType: EnvironmentType;
  status: IncidentStatus;
  title: string;
  cause: string | null;
  startedAt: string;
  acknowledgedAt: string | null;
  resolvedAt: string | null;
  durationSeconds: number;
}

export interface DashboardHourlyMetric {
  hour: string;
  uptimePct: number;
  avgResponseTimeMs: number;
  totalChecks: number;
}

export interface DashboardOverview {
  totalMonitors: number;
  activeMonitors: number;
  upMonitors: number;
  downMonitors: number;
  degradedMonitors: number;
  pausedMonitors: number;
  overallUptime24h: number;
  openIncidents: number;
  avgResponseTimeMs: number;
  hourlyMetrics: DashboardHourlyMetric[];
  recentIncidents: IncidentItem[];
}

export interface ListIncidentsQueryParams {
  status?: IncidentStatus;
  projectId?: string;
  monitorId?: string;
  search?: string;
}
