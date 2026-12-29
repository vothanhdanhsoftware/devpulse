import type { DashboardHourlyMetric, DashboardOverview } from '@devpulse/shared-types';
import { IncidentMapper } from '../incident/incident.mapper';
import type { DashboardCheckSampleRow, DashboardOverviewRaw } from './dashboard.types';

interface HourBucket {
  hourIso: string;
  totalChecks: number;
  upChecks: number;
  latencySum: number;
}

export class DashboardMapper {
  private static buildHourlyMetrics(
    checks: DashboardCheckSampleRow[],
  ): DashboardHourlyMetric[] {
    const buckets = new Map<string, HourBucket>();

    for (const check of checks) {
      const hourDate = new Date(check.checkedAt);
      hourDate.setMinutes(0, 0, 0);
      const key = hourDate.toISOString();

      const existing = buckets.get(key);
      if (existing) {
        existing.totalChecks += 1;
        if (check.isUp) existing.upChecks += 1;
        existing.latencySum += check.responseTimeMs;
      } else {
        buckets.set(key, {
          hourIso: key,
          totalChecks: 1,
          upChecks: check.isUp ? 1 : 0,
          latencySum: check.responseTimeMs,
        });
      }
    }

    return Array.from(buckets.values())
      .sort((a, b) => a.hourIso.localeCompare(b.hourIso))
      .map((bucket) => ({
        hour: bucket.hourIso,
        totalChecks: bucket.totalChecks,
        uptimePct: Number(((bucket.upChecks / bucket.totalChecks) * 100).toFixed(2)),
        avgResponseTimeMs: Math.round(bucket.latencySum / bucket.totalChecks),
      }));
  }

  static toDashboardOverview(raw: DashboardOverviewRaw): DashboardOverview {
    let activeMonitors = 0;
    let upMonitors = 0;
    let downMonitors = 0;
    let degradedMonitors = 0;
    let pausedMonitors = 0;

    for (const m of raw.monitors) {
      if (m.isActive) activeMonitors += 1;
      if (m.status === 'UP') upMonitors += 1;
      else if (m.status === 'DOWN') downMonitors += 1;
      else if (m.status === 'DEGRADED') degradedMonitors += 1;
      else if (m.status === 'PAUSED') pausedMonitors += 1;
    }

    const totalChecks = raw.checks24h.length;
    let upChecks = 0;
    let latencySum = 0;
    for (const check of raw.checks24h) {
      if (check.isUp) upChecks += 1;
      latencySum += check.responseTimeMs;
    }

    const overallUptime24h =
      totalChecks > 0 ? Number(((upChecks / totalChecks) * 100).toFixed(2)) : 100;

    return {
      totalMonitors: raw.monitors.length,
      activeMonitors,
      upMonitors,
      downMonitors,
      degradedMonitors,
      pausedMonitors,
      overallUptime24h,
      openIncidents: raw.openIncidents,
      avgResponseTimeMs: totalChecks > 0 ? Math.round(latencySum / totalChecks) : 0,
      hourlyMetrics: DashboardMapper.buildHourlyMetrics(raw.checks24h),
      recentIncidents: IncidentMapper.toIncidentList(raw.recentIncidents),
    };
  }
}
