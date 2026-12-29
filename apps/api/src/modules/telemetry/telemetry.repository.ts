import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type {
  ErrorGroupStatus,
  ListErrorGroupsQueryParams,
  TelemetryQueryParams,
} from '@devpulse/shared-types';
import { PrismaService } from '../../prisma/prisma.service';
import type {
  ErrorGroupRecord,
  HttpRouteAggregateRow,
  TelemetryHourlyAggregateRow,
  TelemetryOverviewRaw,
} from './telemetry.types';

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;
const TOP_ROUTES_LIMIT = 20;

const ERROR_GROUP_SELECT = {
  id: true,
  projectId: true,
  environmentId: true,
  fingerprint: true,
  name: true,
  message: true,
  stack: true,
  route: true,
  method: true,
  statusCode: true,
  status: true,
  occurrenceCount: true,
  firstSeenAt: true,
  lastSeenAt: true,
  resolvedAt: true,
  project: {
    select: {
      name: true,
    },
  },
  environment: {
    select: {
      name: true,
      type: true,
    },
  },
} as const;

@Injectable()
export class TelemetryRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview(
    workspaceId: string,
    filter: TelemetryQueryParams,
  ): Promise<TelemetryOverviewRaw> {
    const since = new Date(Date.now() - TWENTY_FOUR_HOURS_MS);
    const projectCondition = filter.projectId
      ? Prisma.sql`AND hm.project_id = ${filter.projectId}`
      : Prisma.empty;
    const envCondition = filter.environmentId
      ? Prisma.sql`AND hm.environment_id = ${filter.environmentId}`
      : Prisma.empty;

    const [hourlyBuckets, topRoutes, openErrorGroups] = await Promise.all([
      this.prisma.$queryRaw<TelemetryHourlyAggregateRow[]>`
        SELECT
          date_trunc('hour', hm.recorded_at) AS hour,
          COUNT(*)::bigint AS "requestCount",
          COUNT(*) FILTER (WHERE hm.status_code >= 500)::bigint AS "errorCount",
          COALESCE(SUM(hm.duration_ms), 0)::bigint AS "durationSum"
        FROM http_metrics hm
        INNER JOIN projects p ON p.id = hm.project_id
        WHERE p.workspace_id = ${workspaceId}
          AND hm.recorded_at >= ${since}
          ${projectCondition}
          ${envCondition}
        GROUP BY 1
        ORDER BY 1 ASC
      `,
      this.prisma.$queryRaw<HttpRouteAggregateRow[]>`
        SELECT
          hm.method AS method,
          hm.route AS route,
          COUNT(*)::bigint AS "requestCount",
          COUNT(*) FILTER (WHERE hm.status_code >= 500)::bigint AS "errorCount",
          COALESCE(AVG(hm.duration_ms), 0)::float8 AS "avgDurationMs",
          COALESCE(
            PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY hm.duration_ms),
            0
          )::float8 AS "p95DurationMs"
        FROM http_metrics hm
        INNER JOIN projects p ON p.id = hm.project_id
        WHERE p.workspace_id = ${workspaceId}
          AND hm.recorded_at >= ${since}
          ${projectCondition}
          ${envCondition}
        GROUP BY hm.method, hm.route
        ORDER BY "p95DurationMs" DESC, "requestCount" DESC
        LIMIT ${TOP_ROUTES_LIMIT}
      `,
      this.prisma.errorGroup.count({
        where: {
          status: 'OPEN',
          project: { workspaceId },
          ...(filter.projectId ? { projectId: filter.projectId } : {}),
          ...(filter.environmentId ? { environmentId: filter.environmentId } : {}),
        },
      }),
    ]);

    return {
      hourlyBuckets,
      topRoutes,
      openErrorGroups,
    };
  }

  async listErrorGroups(
    workspaceId: string,
    filter: ListErrorGroupsQueryParams,
  ): Promise<ErrorGroupRecord[]> {
    const keyword = filter.search?.trim();

    return this.prisma.errorGroup.findMany({
      where: {
        project: { workspaceId },
        ...(filter.projectId ? { projectId: filter.projectId } : {}),
        ...(filter.environmentId ? { environmentId: filter.environmentId } : {}),
        ...(filter.status ? { status: filter.status } : {}),
        ...(keyword
          ? {
              OR: [
                { name: { contains: keyword, mode: 'insensitive' } },
                { message: { contains: keyword, mode: 'insensitive' } },
                { route: { contains: keyword, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: { lastSeenAt: 'desc' },
      select: ERROR_GROUP_SELECT,
    });
  }

  async findErrorGroupInWorkspace(
    workspaceId: string,
    errorGroupId: string,
  ): Promise<ErrorGroupRecord | null> {
    return this.prisma.errorGroup.findFirst({
      where: {
        id: errorGroupId,
        project: { workspaceId },
      },
      select: ERROR_GROUP_SELECT,
    });
  }

  async updateErrorGroupStatus(
    errorGroupId: string,
    status: ErrorGroupStatus,
  ): Promise<ErrorGroupRecord> {
    return this.prisma.errorGroup.update({
      where: { id: errorGroupId },
      data: {
        status,
        resolvedAt: status === 'RESOLVED' ? new Date() : null,
      },
      select: ERROR_GROUP_SELECT,
    });
  }
}
