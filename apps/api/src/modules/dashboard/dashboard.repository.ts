import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { INCIDENT_SELECT } from '../incident/incident.repository';
import type { DashboardOverviewRaw } from './dashboard.types';

const RECENT_INCIDENTS_LIMIT = 5;
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

@Injectable()
export class DashboardRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview(workspaceId: string): Promise<DashboardOverviewRaw> {
    const since = new Date(Date.now() - TWENTY_FOUR_HOURS_MS);

    const [monitors, checks24h, openIncidents, recentIncidents] = await Promise.all([
      this.prisma.monitor.findMany({
        where: { project: { workspaceId } },
        select: { status: true, isActive: true },
      }),
      this.prisma.monitorCheck.findMany({
        where: {
          checkedAt: { gte: since },
          monitor: { project: { workspaceId } },
        },
        orderBy: { checkedAt: 'asc' },
        select: {
          isUp: true,
          responseTimeMs: true,
          checkedAt: true,
        },
      }),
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
      checks24h,
      openIncidents,
      recentIncidents,
    };
  }
}
