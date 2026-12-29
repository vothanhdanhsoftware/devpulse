import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  JwtAuthGuard,
  ok,
  telemetrySuccessTypes,
  WorkspaceRoleGuard,
  WorkspaceRoles,
  ZodValidationPipe,
  type AuthenticatedRequest,
} from '@common';
import type { ErrorGroupStatus } from '@devpulse/shared-types';
import {
  errorGroupStatusSchema,
  updateErrorGroupStatusSchema,
  type UpdateErrorGroupStatusInput,
} from '@devpulse/shared-validation';
import { TelemetryService } from './telemetry.service';

@Controller('telemetry')
@UseGuards(JwtAuthGuard, WorkspaceRoleGuard)
export class TelemetryController {
  constructor(private readonly telemetryService: TelemetryService) {}

  @Get('overview')
  async getOverview(
    @Req() req: AuthenticatedRequest,
    @Query('projectId') projectId?: string,
    @Query('environmentId') environmentId?: string,
  ) {
    const overview = await this.telemetryService.getOverview(req.workspace!.workspaceId, {
      projectId,
      environmentId,
    });
    return ok(overview);
  }

  @Get('errors')
  async listErrorGroups(
    @Req() req: AuthenticatedRequest,
    @Query('projectId') projectId?: string,
    @Query('environmentId') environmentId?: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    const parsedStatus = status ? errorGroupStatusSchema.safeParse(status) : null;
    const validStatus: ErrorGroupStatus | undefined = parsedStatus?.success
      ? parsedStatus.data
      : undefined;

    const items = await this.telemetryService.listErrorGroups(
      req.workspace!.workspaceId,
      {
        projectId,
        environmentId,
        status: validStatus,
        search,
      },
    );
    return ok(items);
  }

  @Patch('errors/:errorGroupId/status')
  @WorkspaceRoles('OWNER', 'ADMIN', 'MEMBER')
  async updateErrorGroupStatus(
    @Req() req: AuthenticatedRequest,
    @Param('errorGroupId') errorGroupId: string,
    @Body(new ZodValidationPipe(updateErrorGroupStatusSchema))
    body: UpdateErrorGroupStatusInput,
  ) {
    const updated = await this.telemetryService.updateErrorGroupStatus(
      req.workspace!.workspaceId,
      errorGroupId,
      body.status,
    );
    return ok(updated, telemetrySuccessTypes().ERROR_GROUP_STATUS_UPDATED);
  }
}
