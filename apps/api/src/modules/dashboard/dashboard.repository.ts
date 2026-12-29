import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { INCIDENT_SELECT } from '../incident/incident.repository';
import type {
  DashboardHourlyAggregateRow,
  DashboardOverviewRaw,
} from './dashboard.types';

const RECENT_INCIDENTS_LIMIT = 5;
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

@Injectable()
export class DashboardRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview(workspaceId: string): Promise<DashboardOverviewRaw> {
    const since = new Date(Date.now() - TWENTY_FOUR_HOURS_MS);

    const [monitors, hourlyBuckets, openIncidents, recentIncidents] = await Promise.all([
      this.prisma.monitor.findMany({
        where: { project: { workspaceId } },
        select: { status: true, isActive: true },
      }),
      this.prisma.$queryRaw<DashboardHourlyAggregateRow[]>`
        SELECT
          date_trunc('hour', mc.checked_at) AS hour,
          COUNT(*)::bigint AS "totalChecks",
          COUNT(*) FILTER (WHERE mc.is_up = true)::bigint AS "upChecks",
          COALESCE(SUM(mc.response_time_ms), 0)::bigint AS "latencySum"
        FROM monitor_checks mc
        INNER JOIN monitors m ON m.id = mc.monitor_id
        INNER JOIN projects p ON p.id = m.project_id
        WHERE p.workspace_id = ${workspaceId}
          AND mc.checked_at >= ${since}
        GROUP BY 1
        ORDER BY 1 ASC
      `,
      this.prisma.incident.count({
        where: {
          status: { in: ['OPEN', 'ACKNOWLEDGED'] },
          monitor: { project: { workspaceId } },
        },
      }),
      this.prisma.incident.findMany({
        where: {
          monitor: { project: { workspaceId } },
        },
        orderBy: { startedAt: 'desc' },
        take: RECENT_INCIDENTS_LIMIT,
        select: INCIDENT_SELECT,
      }),
    ]);

    return {
      monitors,
      hourlyBuckets,
      openIncidents,
      recentIncidents,
    };
  }
}
