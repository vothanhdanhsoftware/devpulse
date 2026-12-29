import { Controller, Get, Param, Patch, Query, Req, UseGuards } from '@nestjs/common';
import {
  incidentSuccessTypes,
  JwtAuthGuard,
  ok,
  WorkspaceRoleGuard,
  WorkspaceRoles,
  type AuthenticatedRequest,
} from '@common';
import type { IncidentStatus } from '@devpulse/shared-types';
import { incidentStatusSchema } from '@devpulse/shared-validation';
import { IncidentService } from './incident.service';

@Controller('incidents')
@UseGuards(JwtAuthGuard, WorkspaceRoleGuard)
export class IncidentController {
  constructor(private readonly incidentService: IncidentService) {}

  @Get()
  async list(
    @Req() req: AuthenticatedRequest,
    @Query('status') status?: string,
    @Query('projectId') projectId?: string,
    @Query('monitorId') monitorId?: string,
    @Query('search') search?: string,
  ) {
    const parsedStatus = status ? incidentStatusSchema.safeParse(status) : null;
    const validStatus: IncidentStatus | undefined = parsedStatus?.success
      ? parsedStatus.data
      : undefined;

    const items = await this.incidentService.list(req.workspace!.workspaceId, {
      status: validStatus,
      projectId,
      monitorId,
      search,
    });
    return ok(items);
  }

  @Patch(':incidentId/acknowledge')
  @WorkspaceRoles('OWNER', 'ADMIN', 'MEMBER')
  async acknowledge(
    @Req() req: AuthenticatedRequest,
    @Param('incidentId') incidentId: string,
  ) {
    const updated = await this.incidentService.acknowledge(
      req.workspace!.workspaceId,
      incidentId,
    );
    return ok(updated, incidentSuccessTypes().INCIDENT_ACKNOWLEDGED);
  }

  @Patch(':incidentId/resolve')
  @WorkspaceRoles('OWNER', 'ADMIN', 'MEMBER')
  async resolve(
    @Req() req: AuthenticatedRequest,
    @Param('incidentId') incidentId: string,
  ) {
    const updated = await this.incidentService.resolve(
      req.workspace!.workspaceId,
      incidentId,
    );
    return ok(updated, incidentSuccessTypes().INCIDENT_RESOLVED);
  }
}
