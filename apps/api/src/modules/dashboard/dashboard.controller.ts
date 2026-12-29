import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, ok, WorkspaceRoleGuard, type AuthenticatedRequest } from '@common';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
@UseGuards(JwtAuthGuard, WorkspaceRoleGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('overview')
  async getOverview(@Req() req: AuthenticatedRequest) {
    const overview = await this.dashboardService.getOverview(req.workspace!.workspaceId);
    return ok(overview);
  }
}
