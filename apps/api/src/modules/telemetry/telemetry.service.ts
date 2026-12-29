import { Injectable, NotFoundException } from '@nestjs/common';
import { telemetryErrorTypes, type ApiKeyRequestContext } from '@common';
import type {
  ErrorGroupItem,
  ErrorGroupStatus,
  ListErrorGroupsQueryParams,
  TelemetryOverview,
  TelemetryQueryParams,
} from '@devpulse/shared-types';
import type { IngestTelemetryBatchInput } from '@devpulse/shared-validation';
import { TelemetryMapper } from './telemetry.mapper';
import { TelemetryQueueService } from './telemetry.queue';
import { TelemetryRepository } from './telemetry.repository';

@Injectable()
export class TelemetryService {
  constructor(
    private readonly telemetryRepository: TelemetryRepository,
    private readonly telemetryQueueService: TelemetryQueueService,
  ) {}

  async ingestBatch(
    apiKey: ApiKeyRequestContext,
    input: IngestTelemetryBatchInput,
  ): Promise<{ acceptedMetrics: number; acceptedErrors: number }> {
    await this.telemetryQueueService.enqueueBatch({
      workspaceId: apiKey.workspaceId,
      projectId: apiKey.projectId,
      environmentId: apiKey.environmentId,
      metrics: input.metrics,
      errors: input.errors,
      receivedAt: new Date().toISOString(),
    });

    return {
      acceptedMetrics: input.metrics.length,
      acceptedErrors: input.errors.length,
    };
  }

  async getOverview(
    workspaceId: string,
    filter: TelemetryQueryParams,
  ): Promise<TelemetryOverview> {
    const raw = await this.telemetryRepository.getOverview(workspaceId, filter);
    return TelemetryMapper.toTelemetryOverview(raw);
  }

  async listErrorGroups(
    workspaceId: string,
    filter: ListErrorGroupsQueryParams,
  ): Promise<ErrorGroupItem[]> {
    const records = await this.telemetryRepository.listErrorGroups(workspaceId, filter);
    return TelemetryMapper.toErrorGroupList(records);
  }

  async updateErrorGroupStatus(
    workspaceId: string,
    errorGroupId: string,
    status: ErrorGroupStatus,
  ): Promise<ErrorGroupItem> {
    const existing = await this.telemetryRepository.findErrorGroupInWorkspace(
      workspaceId,
      errorGroupId,
    );
    if (!existing) {
      throw new NotFoundException(telemetryErrorTypes().ERROR_GROUP_NOT_FOUND);
    }

    const updated = await this.telemetryRepository.updateErrorGroupStatus(
      existing.id,
      status,
    );
    return TelemetryMapper.toErrorGroupItem(updated);
  }
}
