import type { Prisma } from '@prisma/client';
import type { EnvironmentType, HttpMethod, MonitorStatus } from '@devpulse/shared-types';

export interface MonitorCheckRecord {
  id: string;
  monitorId: string;
  statusCode: number | null;
  responseTimeMs: number;
  isUp: boolean;
  errorMessage: string | null;
  checkedAt: Date;
}

export interface MonitorRecord {
  id: string;
  projectId: string;
  environmentId: string;
  name: string;
  url: string;
  method: HttpMethod;
  headers: Prisma.JsonValue | null;
  body: string | null;
  intervalSeconds: number;
  timeoutMs: number;
  expectedStatus: number;
  failureThreshold: number;
  isActive: boolean;
  status: MonitorStatus;
  consecutiveFailures: number;
  lastCheckedAt: Date | null;
  lastResponseTimeMs: number | null;
  lastStatusCode: number | null;
  createdAt: Date;
  updatedAt: Date;
  project: {
    name: string;
  };
  environment: {
    name: string;
    type: EnvironmentType;
  };
}

export interface MonitorDetailRecord extends MonitorRecord {
  checks: MonitorCheckRecord[];
}

export interface MonitorEnvironmentScope {
  id: string;
  projectId: string;
}

export interface ListMonitorsFilter {
  projectId?: string;
  environmentId?: string;
  status?: MonitorStatus;
  search?: string;
}

export interface CreateMonitorParams {
  projectId: string;
  environmentId: string;
  name: string;
  url: string;
  method: HttpMethod;
  headers?: Record<string, string>;
  body?: string;
  intervalSeconds: number;
  timeoutMs: number;
  expectedStatus: number;
  failureThreshold: number;
}

export interface UpdateMonitorParams {
  name?: string;
  url?: string;
  method?: HttpMethod;
  headers?: Record<string, string> | null;
  body?: string | null;
  intervalSeconds?: number;
  timeoutMs?: number;
  expectedStatus?: number;
  failureThreshold?: number;
  isActive?: boolean;
  status?: MonitorStatus;
}
