import crypto from 'node:crypto';
import { Injectable } from '@nestjs/common';
import type { IngestErrorPayload, IngestHttpMetricPayload } from '@devpulse/shared-types';
import { PrismaService } from '../prisma/prisma.service';

function buildErrorFingerprint(error: IngestErrorPayload): string {
  const normalized = [
    error.name.trim(),
    error.message.trim().slice(0, 200),
    (error.method ?? '').trim().toUpperCase(),
    (error.route ?? '').trim(),
  ].join('|');

  return crypto.createHash('sha256').update(normalized).digest('hex');
}

@Injectable()
export class TelemetryWorkerRepository {
  constructor(private readonly prisma: PrismaService) {}

  async insertHttpMetrics(
    projectId: string,
    environmentId: string,
    metrics: IngestHttpMetricPayload[],
  ): Promise<number> {
    if (metrics.length === 0) {
      return 0;
    }

    const result = await this.prisma.httpMetric.createMany({
      data: metrics.map((item) => ({
        projectId,
        environmentId,
        method: item.method,
        route: item.route,
        statusCode: item.statusCode,
        durationMs: item.durationMs,
        recordedAt: item.recordedAt ? new Date(item.recordedAt) : new Date(),
      })),
    });

    return result.count;
  }

  async upsertErrorGroups(
    projectId: string,
    environmentId: string,
    errors: IngestErrorPayload[],
  ): Promise<number> {
    if (errors.length === 0) {
      return 0;
    }

    for (const err of errors) {
      const fingerprint = buildErrorFingerprint(err);
      const occurredAt = err.occurredAt ? new Date(err.occurredAt) : new Date();

      await this.prisma.errorGroup.upsert({
        where: {
          projectId_environmentId_fingerprint: {
            projectId,
            environmentId,
            fingerprint,
          },
        },
        create: {
          projectId,
          environmentId,
          fingerprint,
          name: err.name,
          message: err.message,
          stack: err.stack ?? null,
          route: err.route ?? null,
          method: err.method ?? null,
          statusCode: err.statusCode ?? null,
          status: 'OPEN',
          occurrenceCount: 1,
          firstSeenAt: occurredAt,
          lastSeenAt: occurredAt,
        },
        update: {
          occurrenceCount: { increment: 1 },
          lastSeenAt: occurredAt,
          stack: err.stack ?? undefined,
          statusCode: err.statusCode ?? undefined,
          status: 'OPEN',
          resolvedAt: null,
        },
      });
    }

    return errors.length;
  }
}
