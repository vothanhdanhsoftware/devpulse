import type { Prisma } from '@prisma/client';
import type {
  HttpMethod,
  MonitorStatus,
  NotificationChannelType,
} from '@devpulse/shared-types';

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
  projectId: string;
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
  project: {
    workspaceId: string;
    name: string;
  };
  environment: {
    name: string;
  };
}

export interface MatchingAlertRuleRecord {
  id: string;
  name: string;
  cooldownMinutes: number;
  lastTriggeredAt: Date | null;
  channel: {
    id: string;
    name: string;
    type: NotificationChannelType;
    config: Prisma.JsonValue;
  };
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
