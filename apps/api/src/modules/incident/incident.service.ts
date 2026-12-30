import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { incidentErrorTypes } from '@common';
import type { IncidentItem } from '@devpulse/shared-types';
import { IncidentMapper } from './incident.mapper';
import { IncidentRepository } from './incident.repository';
import type { ListIncidentsFilter } from './incident.types';

@Injectable()
export class IncidentService {
  constructor(private readonly incidentRepository: IncidentRepository) {}

  async list(workspaceId: string, filter: ListIncidentsFilter): Promise<IncidentItem[]> {
    const records = await this.incidentRepository.listByWorkspace(workspaceId, filter);
    return IncidentMapper.toIncidentList(records);
  }

  async acknowledge(workspaceId: string, incidentId: string): Promise<IncidentItem> {
    const existing = await this.incidentRepository.findByIdInWorkspace(
      workspaceId,
      incidentId,
    );
    if (!existing) {
      throw new NotFoundException(incidentErrorTypes().INCIDENT_NOT_FOUND);
    }
    if (existing.status === 'RESOLVED') {
      throw new ConflictException(incidentErrorTypes().INCIDENT_ALREADY_RESOLVED);
    }
    if (existing.status === 'ACKNOWLEDGED') {
      return IncidentMapper.toIncidentItem(existing);
    }

    const updated = await this.incidentRepository.acknowledge(existing.id, new Date());
    return IncidentMapper.toIncidentItem(updated);
  }

  async resolve(workspaceId: string, incidentId: string): Promise<IncidentItem> {
    const existing = await this.incidentRepository.findByIdInWorkspace(
      workspaceId,
      incidentId,
    );
    if (!existing) {
      throw new NotFoundException(incidentErrorTypes().INCIDENT_NOT_FOUND);
    }
    if (existing.status === 'RESOLVED') {
      throw new ConflictException(incidentErrorTypes().INCIDENT_ALREADY_RESOLVED);
    }

    const updated = await this.incidentRepository.resolve(existing.id, new Date());
    return IncidentMapper.toIncidentItem(updated);
  }
}
