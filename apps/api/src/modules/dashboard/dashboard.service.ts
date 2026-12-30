import { Injectable } from '@nestjs/common';
import type { DashboardOverview } from '@devpulse/shared-types';
import { DashboardMapper } from './dashboard.mapper';
import { DashboardRepository } from './dashboard.repository';

@Injectable()
export class DashboardService {
  constructor(private readonly dashboardRepository: DashboardRepository) {}

  async getOverview(workspaceId: string): Promise<DashboardOverview> {
    const raw = await this.dashboardRepository.getOverview(workspaceId);
    return DashboardMapper.toDashboardOverview(raw);
  }
}
