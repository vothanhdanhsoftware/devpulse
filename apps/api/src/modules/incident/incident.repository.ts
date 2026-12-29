import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import type { IncidentRecord, ListIncidentsFilter } from './incident.types';

export const INCIDENT_SELECT = {
  id: true,
  monitorId: true,
  status: true,
  title: true,
  cause: true,
  startedAt: true,
  acknowledgedAt: true,
  resolvedAt: true,
  monitor: {
    select: {
      name: true,
      url: true,
      projectId: true,
      environmentId: true,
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
    },
  },
} as const;

@Injectable()
export class IncidentRepository {
  constructor(private readonly prisma: PrismaService) {}

  async listByWorkspace(
    workspaceId: string,
    filter: ListIncidentsFilter,
  ): Promise<IncidentRecord[]> {
    const keyword = filter.search?.trim();

    return this.prisma.incident.findMany({
      where: {
        monitor: {
          project: { workspaceId },
          ...(filter.projectId ? { projectId: filter.projectId } : {}),
        },
        ...(filter.monitorId ? { monitorId: filter.monitorId } : {}),
        ...(filter.status ? { status: filter.status } : {}),
        ...(keyword
          ? {
              OR: [
                { title: { contains: keyword, mode: 'insensitive' } },
                { cause: { contains: keyword, mode: 'insensitive' } },
                { monitor: { name: { contains: keyword, mode: 'insensitive' } } },
                { monitor: { url: { contains: keyword, mode: 'insensitive' } } },
              ],
            }
          : {}),
      },
      orderBy: { startedAt: 'desc' },
      select: INCIDENT_SELECT,
    });
  }

  async findByIdInWorkspace(
    workspaceId: string,
    incidentId: string,
  ): Promise<IncidentRecord | null> {
    return this.prisma.incident.findFirst({
      where: {
        id: incidentId,
        monitor: {
          project: { workspaceId },
        },
      },
      select: INCIDENT_SELECT,
    });
  }

  async acknowledge(incidentId: string, acknowledgedAt: Date): Promise<IncidentRecord> {
    return this.prisma.incident.update({
      where: { id: incidentId },
      data: {
        status: 'ACKNOWLEDGED',
        acknowledgedAt,
      },
      select: INCIDENT_SELECT,
    });
  }

  async resolve(incidentId: string, resolvedAt: Date): Promise<IncidentRecord> {
    return this.prisma.incident.update({
      where: { id: incidentId },
      data: {
        status: 'RESOLVED',
        resolvedAt,
      },
      select: INCIDENT_SELECT,
    });
  }
}
