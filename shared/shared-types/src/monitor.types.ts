import type { EnvironmentType } from './project.types';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD';

export type MonitorStatus = 'UP' | 'DOWN' | 'DEGRADED' | 'PAUSED' | 'PENDING';

export type IncidentStatus = 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED';

export interface MonitorCheckItem {
  id: string;
  monitorId: string;
  statusCode: number | null;
  responseTimeMs: number;
  isUp: boolean;
  errorMessage: string | null;
  checkedAt: string;
}

export interface MonitorItem {
  id: string;
  projectId: string;
  projectName: string;
  environmentId: string;
  environmentName: string;
  environmentType: EnvironmentType;
  name: string;
  url: string;
  method: HttpMethod;
  headers: Record<string, string> | null;
  body: string | null;
  intervalSeconds: number;
  timeoutMs: number;
  expectedStatus: number;
  failureThreshold: number;
  isActive: boolean;
  status: MonitorStatus;
  consecutiveFailures: number;
  lastCheckedAt: string | null;
  lastResponseTimeMs: number | null;
  lastStatusCode: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface MonitorDetail extends MonitorItem {
  recentChecks: MonitorCheckItem[];
}

export interface ListMonitorsQueryParams {
  projectId?: string;
  environmentId?: string;
  status?: MonitorStatus;
  search?: string;
}
