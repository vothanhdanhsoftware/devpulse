import type { DashboardHourlyMetric, DashboardOverview } from '@devpulse/shared-types';
import { IncidentMapper } from '../incident/incident.mapper';
import type { DashboardOverviewRaw } from './dashboard.types';

export class DashboardMapper {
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

    let totalChecks = 0;
    let upChecks = 0;
    let latencySum = 0;

    const hourlyMetrics: DashboardHourlyMetric[] = raw.hourlyBuckets.map((bucket) => {
      const bucketTotal = Number(bucket.totalChecks);
      const bucketUp = Number(bucket.upChecks);
      const bucketLatency = Number(bucket.latencySum);

      totalChecks += bucketTotal;
      upChecks += bucketUp;
      latencySum += bucketLatency;

      return {
        hour: bucket.hour.toISOString(),
        totalChecks: bucketTotal,
        uptimePct:
          bucketTotal > 0 ? Number(((bucketUp / bucketTotal) * 100).toFixed(2)) : 100,
        avgResponseTimeMs: bucketTotal > 0 ? Math.round(bucketLatency / bucketTotal) : 0,
      };
    });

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
      hourlyMetrics,
      recentIncidents: IncidentMapper.toIncidentList(raw.recentIncidents),
    };
  }
}
