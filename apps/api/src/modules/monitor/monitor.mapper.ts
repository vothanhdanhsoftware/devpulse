import type { Prisma } from '@prisma/client';
import type {
  MonitorCheckItem,
  MonitorDetail,
  MonitorItem,
} from '@devpulse/shared-types';
import type {
  MonitorCheckRecord,
  MonitorDetailRecord,
  MonitorRecord,
} from './monitor.types';

export class MonitorMapper {
  private static parseHeaders(
    raw: Prisma.JsonValue | null,
  ): Record<string, string> | null {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return null;
    }

    const entries = Object.entries(raw).filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string',
    );
    return entries.length > 0 ? Object.fromEntries(entries) : null;
  }

  static toMonitorCheckItem(record: MonitorCheckRecord): MonitorCheckItem {
    return {
      id: record.id,
      monitorId: record.monitorId,
      statusCode: record.statusCode,
      responseTimeMs: record.responseTimeMs,
      isUp: record.isUp,
      errorMessage: record.errorMessage,
      checkedAt: record.checkedAt.toISOString(),
    };
  }

  static toMonitorCheckList(records: MonitorCheckRecord[]): MonitorCheckItem[] {
    return records.map((item) => MonitorMapper.toMonitorCheckItem(item));
  }

  static toMonitorItem(record: MonitorRecord): MonitorItem {
    return {
      id: record.id,
      projectId: record.projectId,
      projectName: record.project.name,
      environmentId: record.environmentId,
      environmentName: record.environment.name,
      environmentType: record.environment.type,
      name: record.name,
      url: record.url,
      method: record.method,
      headers: MonitorMapper.parseHeaders(record.headers),
      body: record.body,
      intervalSeconds: record.intervalSeconds,
      timeoutMs: record.timeoutMs,
      expectedStatus: record.expectedStatus,
      failureThreshold: record.failureThreshold,
      isActive: record.isActive,
      status: record.status,
      consecutiveFailures: record.consecutiveFailures,
      lastCheckedAt: record.lastCheckedAt ? record.lastCheckedAt.toISOString() : null,
      lastResponseTimeMs: record.lastResponseTimeMs,
      lastStatusCode: record.lastStatusCode,
      createdAt: record.createdAt.toISOString(),
      updatedAt: record.updatedAt.toISOString(),
    };
  }

  static toMonitorList(records: MonitorRecord[]): MonitorItem[] {
    return records.map((item) => MonitorMapper.toMonitorItem(item));
  }

  static toMonitorDetail(record: MonitorDetailRecord): MonitorDetail {
    return {
      ...MonitorMapper.toMonitorItem(record),
      recentChecks: MonitorMapper.toMonitorCheckList(record.checks),
    };
  }
}
