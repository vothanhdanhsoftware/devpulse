import type {
  ErrorGroupItem,
  HttpRouteMetricSummary,
  TelemetryHourlyPoint,
  TelemetryOverview,
} from '@devpulse/shared-types';
import type { ErrorGroupRecord, TelemetryOverviewRaw } from './telemetry.types';

export class TelemetryMapper {
  static toTelemetryOverview(raw: TelemetryOverviewRaw): TelemetryOverview {
    let totalRequests24h = 0;
    let totalErrors24h = 0;
    let totalDurationSum = 0;

    const hourlyPoints: TelemetryHourlyPoint[] = raw.hourlyBuckets.map((bucket) => {
      const reqCount = Number(bucket.requestCount);
      const errCount = Number(bucket.errorCount);
      const durSum = Number(bucket.durationSum);

      totalRequests24h += reqCount;
      totalErrors24h += errCount;
      totalDurationSum += durSum;

      return {
        hour: bucket.hour.toISOString(),
        requestCount: reqCount,
        errorCount: errCount,
        avgDurationMs: reqCount > 0 ? Math.round(durSum / reqCount) : 0,
      };
    });

    const topRoutes: HttpRouteMetricSummary[] = raw.topRoutes.map((row) => {
      const reqCount = Number(row.requestCount);
      const errCount = Number(row.errorCount);
      return {
        method: row.method,
        route: row.route,
        requestCount: reqCount,
        errorCount: errCount,
        errorRatePct: reqCount > 0 ? Number(((errCount / reqCount) * 100).toFixed(2)) : 0,
        avgDurationMs: Math.round(row.avgDurationMs),
        p95DurationMs: Math.round(row.p95DurationMs),
      };
    });

    return {
      totalRequests24h,
      totalErrors24h,
      errorRatePct:
        totalRequests24h > 0
          ? Number(((totalErrors24h / totalRequests24h) * 100).toFixed(2))
          : 0,
      avgDurationMs:
        totalRequests24h > 0 ? Math.round(totalDurationSum / totalRequests24h) : 0,
      openErrorGroups: raw.openErrorGroups,
      hourlyPoints,
      topRoutes,
    };
  }

  static toErrorGroupItem(record: ErrorGroupRecord): ErrorGroupItem {
    return {
      id: record.id,
      projectId: record.projectId,
      projectName: record.project.name,
      environmentId: record.environmentId,
      environmentName: record.environment.name,
      environmentType: record.environment.type,
      fingerprint: record.fingerprint,
      name: record.name,
      message: record.message,
      stack: record.stack,
      route: record.route,
      method: record.method,
      statusCode: record.statusCode,
      status: record.status,
      occurrenceCount: record.occurrenceCount,
      firstSeenAt: record.firstSeenAt.toISOString(),
      lastSeenAt: record.lastSeenAt.toISOString(),
      resolvedAt: record.resolvedAt ? record.resolvedAt.toISOString() : null,
    };
  }

  static toErrorGroupList(records: ErrorGroupRecord[]): ErrorGroupItem[] {
    return records.map((item) => TelemetryMapper.toErrorGroupItem(item));
  }
}
