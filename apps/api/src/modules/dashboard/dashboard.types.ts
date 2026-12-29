import type { MonitorStatus } from '@devpulse/shared-types';
import type { IncidentRecord } from '../incident/incident.types';

export interface DashboardMonitorStatusRow {
  status: MonitorStatus;
  isActive: boolean;
}

export interface DashboardCheckSampleRow {
  isUp: boolean;
  responseTimeMs: number;
  checkedAt: Date;
}

export interface DashboardOverviewRaw {
  monitors: DashboardMonitorStatusRow[];
  checks24h: DashboardCheckSampleRow[];
  openIncidents: number;
  recentIncidents: IncidentRecord[];
}
