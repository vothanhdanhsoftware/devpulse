import type { MonitorStatus } from '@devpulse/shared-types';
import type { IncidentRecord } from '../incident/incident.types';

export interface DashboardMonitorStatusRow {
  status: MonitorStatus;
  isActive: boolean;
}

export interface DashboardHourlyAggregateRow {
  hour: Date;
  totalChecks: bigint;
  upChecks: bigint;
  latencySum: bigint;
}

export interface DashboardOverviewRaw {
  monitors: DashboardMonitorStatusRow[];
  hourlyBuckets: DashboardHourlyAggregateRow[];
  openIncidents: number;
  recentIncidents: IncidentRecord[];
}
