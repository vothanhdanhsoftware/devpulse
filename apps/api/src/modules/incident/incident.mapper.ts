import type { IncidentItem } from '@devpulse/shared-types';
import type { IncidentRecord } from './incident.types';

export class IncidentMapper {
  static toIncidentItem(record: IncidentRecord, now: Date = new Date()): IncidentItem {
    const endTime = record.resolvedAt ?? now;
    const durationSeconds = Math.max(
      0,
      Math.floor((endTime.getTime() - record.startedAt.getTime()) / 1000),
    );

    return {
      id: record.id,
      monitorId: record.monitorId,
      monitorName: record.monitor.name,
      monitorUrl: record.monitor.url,
      projectId: record.monitor.projectId,
      projectName: record.monitor.project.name,
      environmentId: record.monitor.environmentId,
      environmentName: record.monitor.environment.name,
      environmentType: record.monitor.environment.type,
      status: record.status,
      title: record.title,
      cause: record.cause,
      startedAt: record.startedAt.toISOString(),
      acknowledgedAt: record.acknowledgedAt ? record.acknowledgedAt.toISOString() : null,
      resolvedAt: record.resolvedAt ? record.resolvedAt.toISOString() : null,
      durationSeconds,
    };
  }

  static toIncidentList(records: IncidentRecord[]): IncidentItem[] {
    const now = new Date();
    return records.map((item) => IncidentMapper.toIncidentItem(item, now));
  }
}
