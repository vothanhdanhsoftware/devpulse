import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { MONITOR_DEFAULTS } from '@devpulse/shared-constants';
import { PrismaService } from '../../prisma/prisma.service';
import type {
  CreateMonitorParams,
  ListMonitorsFilter,
  MonitorCheckRecord,
  MonitorDetailRecord,
  MonitorEnvironmentScope,
  MonitorRecord,
  UpdateMonitorParams,
} from './monitor.types';

const MONITOR_SELECT = {
  id: true,
  projectId: true,
  environmentId: true,
  name: true,
  url: true,
  method: true,
  headers: true,
  body: true,
  intervalSeconds: true,
  timeoutMs: true,
  expectedStatus: true,
  failureThreshold: true,
  isActive: true,
  status: true,
  consecutiveFailures: true,
  lastCheckedAt: true,
  lastResponseTimeMs: true,
  lastStatusCode: true,
  createdAt: true,
  updatedAt: true,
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

const MONITOR_CHECK_SELECT = {
  id: true,
  monitorId: true,
  statusCode: true,
  responseTimeMs: true,
  isUp: true,
  errorMessage: true,
  checkedAt: true,
} as const;

@Injectable()
export class MonitorRepository {
  constructor(private readonly prisma: PrismaService) {}

  async listByWorkspace(
    workspaceId: string,
    filter: ListMonitorsFilter,
  ): Promise<MonitorRecord[]> {
    const keyword = filter.search?.trim();

    return this.prisma.monitor.findMany({
      where: {
        project: { workspaceId },
        ...(filter.projectId ? { projectId: filter.projectId } : {}),
        ...(filter.environmentId ? { environmentId: filter.environmentId } : {}),
        ...(filter.status ? { status: filter.status } : {}),
        ...(keyword
          ? {
              OR: [
                { name: { contains: keyword, mode: 'insensitive' } },
                { url: { contains: keyword, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      select: MONITOR_SELECT,
    });
  }

  async findByIdInWorkspace(
    workspaceId: string,
    monitorId: string,
  ): Promise<MonitorDetailRecord | null> {
    return this.prisma.monitor.findFirst({
      where: {
        id: monitorId,
        project: { workspaceId },
      },
      select: {
        ...MONITOR_SELECT,
        checks: {
          orderBy: { checkedAt: 'desc' },
          take: MONITOR_DEFAULTS.DEFAULT_CHECKS_LIMIT,
          select: MONITOR_CHECK_SELECT,
        },
      },
    });
  }

  async findEnvironmentInWorkspace(
    workspaceId: string,
    environmentId: string,
  ): Promise<MonitorEnvironmentScope | null> {
    return this.prisma.environment.findFirst({
      where: {
        id: environmentId,
        project: { workspaceId },
      },
      select: {
        id: true,
        projectId: true,
      },
    });
  }

  async create(params: CreateMonitorParams): Promise<MonitorRecord> {
    return this.prisma.monitor.create({
      data: {
        projectId: params.projectId,
        environmentId: params.environmentId,
        name: params.name,
        url: params.url,
        method: params.method,
        headers:
          params.headers !== undefined
            ? (params.headers as Prisma.InputJsonValue)
            : Prisma.JsonNull,
        body: params.body ?? null,
        intervalSeconds: params.intervalSeconds,
        timeoutMs: params.timeoutMs,
        expectedStatus: params.expectedStatus,
        failureThreshold: params.failureThreshold,
      },
      select: MONITOR_SELECT,
    });
  }

  async update(monitorId: string, params: UpdateMonitorParams): Promise<MonitorRecord> {
    const data: Prisma.MonitorUpdateInput = {
      ...(params.name !== undefined ? { name: params.name } : {}),
      ...(params.url !== undefined ? { url: params.url } : {}),
      ...(params.method !== undefined ? { method: params.method } : {}),
      ...(params.headers !== undefined
        ? {
            headers:
              params.headers === null
                ? Prisma.JsonNull
                : (params.headers as Prisma.InputJsonValue),
          }
        : {}),
      ...(params.body !== undefined ? { body: params.body } : {}),
      ...(params.intervalSeconds !== undefined
        ? { intervalSeconds: params.intervalSeconds }
        : {}),
      ...(params.timeoutMs !== undefined ? { timeoutMs: params.timeoutMs } : {}),
      ...(params.expectedStatus !== undefined
        ? { expectedStatus: params.expectedStatus }
        : {}),
      ...(params.failureThreshold !== undefined
        ? { failureThreshold: params.failureThreshold }
        : {}),
      ...(params.isActive !== undefined ? { isActive: params.isActive } : {}),
      ...(params.status !== undefined ? { status: params.status } : {}),
    };

    return this.prisma.monitor.update({
      where: { id: monitorId },
      data,
      select: MONITOR_SELECT,
    });
  }

  async delete(monitorId: string): Promise<void> {
    await this.prisma.monitor.delete({
      where: { id: monitorId },
    });
  }

  async listChecks(monitorId: string, limit: number): Promise<MonitorCheckRecord[]> {
    return this.prisma.monitorCheck.findMany({
      where: { monitorId },
      orderBy: { checkedAt: 'desc' },
      take: limit,
      select: MONITOR_CHECK_SELECT,
    });
  }
}
