import { Injectable } from '@nestjs/common';
import type { AlertEventType, MonitorStatus } from '@devpulse/shared-types';
import { PrismaService } from '../prisma/prisma.service';
import type {
  DueMonitorRecord,
  MatchingAlertRuleRecord,
  MonitorForProbeRecord,
  RecordCheckOutcome,
  RecordCheckResultParams,
} from './monitor-worker.types';

@Injectable()
export class MonitorWorkerRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findDueMonitors(now: Date): Promise<DueMonitorRecord[]> {
    const activeMonitors = await this.prisma.monitor.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        intervalSeconds: true,
        lastCheckedAt: true,
      },
    });

    const nowMs = now.getTime();
    return activeMonitors.filter((monitor) => {
      if (!monitor.lastCheckedAt) {
        return true;
      }
      return nowMs - monitor.lastCheckedAt.getTime() >= monitor.intervalSeconds * 1000;
    });
  }

  async findMonitorForProbe(monitorId: string): Promise<MonitorForProbeRecord | null> {
    return this.prisma.monitor.findUnique({
      where: { id: monitorId },
      select: {
        id: true,
        projectId: true,
        name: true,
        url: true,
        method: true,
        headers: true,
        body: true,
        timeoutMs: true,
        expectedStatus: true,
        failureThreshold: true,
        isActive: true,
        status: true,
        consecutiveFailures: true,
        project: {
          select: {
            workspaceId: true,
            name: true,
          },
        },
        environment: {
          select: {
            name: true,
          },
        },
      },
    });
  }

  async findMatchingAlertRules(
    workspaceId: string,
    projectId: string,
    event: AlertEventType,
  ): Promise<MatchingAlertRuleRecord[]> {
    return this.prisma.alertRule.findMany({
      where: {
        workspaceId,
        isActive: true,
        channel: { isActive: true },
        OR: [{ projectId: null }, { projectId }],
        ...(event === 'INCIDENT_OPENED'
          ? { notifyOnDown: true }
          : { notifyOnRecovered: true }),
      },
      select: {
        id: true,
        name: true,
        cooldownMinutes: true,
        lastTriggeredAt: true,
        channel: {
          select: {
            id: true,
            name: true,
            type: true,
            config: true,
          },
        },
      },
    });
  }

  async markAlertRuleTriggered(ruleId: string, triggeredAt: Date): Promise<void> {
    await this.prisma.alertRule.update({
      where: { id: ruleId },
      data: { lastTriggeredAt: triggeredAt },
    });
  }

  async recordCheckAndUpdateIncident(
    params: RecordCheckResultParams,
  ): Promise<RecordCheckOutcome> {
    const { monitor, probe } = params;

    return this.prisma.$transaction(async (tx) => {
      await tx.monitorCheck.create({
        data: {
          monitorId: monitor.id,
          statusCode: probe.statusCode,
          responseTimeMs: probe.responseTimeMs,
          isUp: probe.isUp,
          errorMessage: probe.errorMessage,
          checkedAt: probe.checkedAt,
        },
      });

      const activeIncident = await tx.incident.findFirst({
        where: {
          monitorId: monitor.id,
          status: { in: ['OPEN', 'ACKNOWLEDGED'] },
        },
        orderBy: { startedAt: 'desc' },
        select: { id: true },
      });

      let nextStatus: MonitorStatus;
      let nextConsecutiveFailures: number;
      let incidentOpened = false;
      let incidentResolved = false;

      if (probe.isUp) {
        nextStatus = 'UP';
        nextConsecutiveFailures = 0;

        if (activeIncident) {
          await tx.incident.update({
            where: { id: activeIncident.id },
            data: {
              status: 'RESOLVED',
              resolvedAt: probe.checkedAt,
            },
          });
          incidentResolved = true;
        }
      } else {
        nextConsecutiveFailures = monitor.consecutiveFailures + 1;
        if (nextConsecutiveFailures >= monitor.failureThreshold) {
          nextStatus = 'DOWN';
          if (!activeIncident) {
            await tx.incident.create({
              data: {
                monitorId: monitor.id,
                status: 'OPEN',
                title: `${monitor.name} is DOWN`,
                cause: probe.errorMessage,
                startedAt: probe.checkedAt,
              },
            });
            incidentOpened = true;
          }
        } else {
          nextStatus = monitor.status === 'DOWN' ? 'DOWN' : 'DEGRADED';
        }
      }

      await tx.monitor.update({
        where: { id: monitor.id },
        data: {
          status: nextStatus,
          consecutiveFailures: nextConsecutiveFailures,
          lastCheckedAt: probe.checkedAt,
          lastResponseTimeMs: probe.responseTimeMs,
          lastStatusCode: probe.statusCode,
        },
      });

      return {
        previousStatus: monitor.status,
        nextStatus,
        consecutiveFailures: nextConsecutiveFailures,
        incidentOpened,
        incidentResolved,
      };
    });
  }
}
