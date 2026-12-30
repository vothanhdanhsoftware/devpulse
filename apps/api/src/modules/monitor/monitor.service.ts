import { Injectable, NotFoundException } from '@nestjs/common';
import { monitorErrorTypes } from '@common';
import { MONITOR_DEFAULTS } from '@devpulse/shared-constants';
import type {
  MonitorCheckItem,
  MonitorDetail,
  MonitorItem,
  MonitorStatus,
} from '@devpulse/shared-types';
import type { CreateMonitorInput, UpdateMonitorInput } from '@devpulse/shared-validation';
import { MonitorMapper } from './monitor.mapper';
import { MonitorRepository } from './monitor.repository';
import type { ListMonitorsFilter } from './monitor.types';

@Injectable()
export class MonitorService {
  constructor(private readonly monitorRepository: MonitorRepository) {}

  async list(workspaceId: string, filter: ListMonitorsFilter): Promise<MonitorItem[]> {
    const records = await this.monitorRepository.listByWorkspace(workspaceId, filter);
    return MonitorMapper.toMonitorList(records);
  }

  async getById(workspaceId: string, monitorId: string): Promise<MonitorDetail> {
    const record = await this.monitorRepository.findByIdInWorkspace(
      workspaceId,
      monitorId,
    );
    if (!record) {
      throw new NotFoundException(monitorErrorTypes().MONITOR_NOT_FOUND);
    }
    return MonitorMapper.toMonitorDetail(record);
  }

  async create(workspaceId: string, input: CreateMonitorInput): Promise<MonitorItem> {
    const envScope = await this.monitorRepository.findEnvironmentInWorkspace(
      workspaceId,
      input.environmentId,
    );
    if (!envScope) {
      throw new NotFoundException(monitorErrorTypes().MONITOR_ENVIRONMENT_NOT_FOUND);
    }

    const created = await this.monitorRepository.create({
      projectId: envScope.projectId,
      environmentId: envScope.id,
      name: input.name,
      url: input.url,
      method: input.method,
      headers: input.headers,
      body: input.body,
      intervalSeconds: input.intervalSeconds,
      timeoutMs: input.timeoutMs,
      expectedStatus: input.expectedStatus,
      failureThreshold: input.failureThreshold,
    });

    return MonitorMapper.toMonitorItem(created);
  }

  async update(
    workspaceId: string,
    monitorId: string,
    input: UpdateMonitorInput,
  ): Promise<MonitorItem> {
    const existing = await this.monitorRepository.findByIdInWorkspace(
      workspaceId,
      monitorId,
    );
    if (!existing) {
      throw new NotFoundException(monitorErrorTypes().MONITOR_NOT_FOUND);
    }

    let nextStatus: MonitorStatus | undefined;
    if (input.isActive !== undefined && input.isActive !== existing.isActive) {
      nextStatus = input.isActive ? 'PENDING' : 'PAUSED';
    }

    const updated = await this.monitorRepository.update(existing.id, {
      ...input,
      ...(nextStatus ? { status: nextStatus } : {}),
    });

    return MonitorMapper.toMonitorItem(updated);
  }

  async toggle(
    workspaceId: string,
    monitorId: string,
    isActive: boolean,
  ): Promise<MonitorItem> {
    const existing = await this.monitorRepository.findByIdInWorkspace(
      workspaceId,
      monitorId,
    );
    if (!existing) {
      throw new NotFoundException(monitorErrorTypes().MONITOR_NOT_FOUND);
    }

    const updated = await this.monitorRepository.update(existing.id, {
      isActive,
      status: isActive ? 'PENDING' : 'PAUSED',
    });

    return MonitorMapper.toMonitorItem(updated);
  }

  async remove(workspaceId: string, monitorId: string): Promise<{ deletedId: string }> {
    const existing = await this.monitorRepository.findByIdInWorkspace(
      workspaceId,
      monitorId,
    );
    if (!existing) {
      throw new NotFoundException(monitorErrorTypes().MONITOR_NOT_FOUND);
    }

    await this.monitorRepository.delete(existing.id);
    return { deletedId: existing.id };
  }

  async listChecks(
    workspaceId: string,
    monitorId: string,
    requestedLimit?: number,
  ): Promise<MonitorCheckItem[]> {
    const existing = await this.monitorRepository.findByIdInWorkspace(
      workspaceId,
      monitorId,
    );
    if (!existing) {
      throw new NotFoundException(monitorErrorTypes().MONITOR_NOT_FOUND);
    }

    const limit = Math.min(
      Math.max(requestedLimit ?? MONITOR_DEFAULTS.DEFAULT_CHECKS_LIMIT, 1),
      MONITOR_DEFAULTS.MAX_CHECKS_LIMIT,
    );

    const checks = await this.monitorRepository.listChecks(existing.id, limit);
    return MonitorMapper.toMonitorCheckList(checks);
  }
}
