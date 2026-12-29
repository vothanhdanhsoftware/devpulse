import type { Prisma } from '@prisma/client';
import type { HttpMethod, MonitorStatus } from '@devpulse/shared-types';

export interface UptimeCheckJobData {
  monitorId: string;
  enqueuedAt: string;
}

export interface DueMonitorRecord {
  id: string;
  name: string;
  intervalSeconds: number;
  lastCheckedAt: Date | null;
}

export interface MonitorForProbeRecord {
  id: string;
  name: string;
  url: string;
  method: HttpMethod;
  headers: Prisma.JsonValue | null;
  body: string | null;
  timeoutMs: number;
  expectedStatus: number;
  failureThreshold: number;
  isActive: boolean;
  status: MonitorStatus;
  consecutiveFailures: number;
}

export interface HttpProbeParams {
  url: string;
  method: HttpMethod;
  headers: Prisma.JsonValue | null;
  body: string | null;
  timeoutMs: number;
  expectedStatus: number;
}

export interface HttpProbeResult {
  isUp: boolean;
  statusCode: number | null;
  responseTimeMs: number;
  errorMessage: string | null;
  checkedAt: Date;
}

export interface RecordCheckResultParams {
  monitor: MonitorForProbeRecord;
  probe: HttpProbeResult;
}

export interface RecordCheckOutcome {
  previousStatus: MonitorStatus;
  nextStatus: MonitorStatus;
  consecutiveFailures: number;
  incidentOpened: boolean;
  incidentResolved: boolean;
}
