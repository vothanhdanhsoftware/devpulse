import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  JwtAuthGuard,
  monitorSuccessTypes,
  ok,
  WorkspaceRoleGuard,
  WorkspaceRoles,
  ZodValidationPipe,
  type AuthenticatedRequest,
} from '@common';
import type { MonitorStatus } from '@devpulse/shared-types';
import {
  createMonitorSchema,
  monitorStatusSchema,
  toggleMonitorSchema,
  updateMonitorSchema,
  type CreateMonitorInput,
  type ToggleMonitorInput,
  type UpdateMonitorInput,
} from '@devpulse/shared-validation';
import { MonitorService } from './monitor.service';

@Controller('monitors')
@UseGuards(JwtAuthGuard, WorkspaceRoleGuard)
export class MonitorController {
  constructor(private readonly monitorService: MonitorService) {}

  @Get()
  async list(
    @Req() req: AuthenticatedRequest,
    @Query('projectId') projectId?: string,
    @Query('environmentId') environmentId?: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    const parsedStatus = status ? monitorStatusSchema.safeParse(status) : null;
    const validStatus: MonitorStatus | undefined = parsedStatus?.success
      ? parsedStatus.data
      : undefined;

    const items = await this.monitorService.list(req.workspace!.workspaceId, {
      projectId,
      environmentId,
      status: validStatus,
      search,
    });
    return ok(items);
  }

  @Post()
  @WorkspaceRoles('OWNER', 'ADMIN', 'MEMBER')
  async create(
    @Req() req: AuthenticatedRequest,
    @Body(new ZodValidationPipe(createMonitorSchema)) body: CreateMonitorInput,
  ) {
    const created = await this.monitorService.create(req.workspace!.workspaceId, body);
    return ok(created, monitorSuccessTypes().MONITOR_CREATED);
  }

  @Get(':monitorId')
  async getById(@Req() req: AuthenticatedRequest, @Param('monitorId') monitorId: string) {
    const detail = await this.monitorService.getById(
      req.workspace!.workspaceId,
      monitorId,
    );
    return ok(detail);
  }

  @Patch(':monitorId')
  @WorkspaceRoles('OWNER', 'ADMIN', 'MEMBER')
  async update(
    @Req() req: AuthenticatedRequest,
    @Param('monitorId') monitorId: string,
    @Body(new ZodValidationPipe(updateMonitorSchema)) body: UpdateMonitorInput,
  ) {
    const updated = await this.monitorService.update(
      req.workspace!.workspaceId,
      monitorId,
      body,
    );
    return ok(updated, monitorSuccessTypes().MONITOR_UPDATED);
  }

  @Patch(':monitorId/toggle')
  @WorkspaceRoles('OWNER', 'ADMIN', 'MEMBER')
  async toggle(
    @Req() req: AuthenticatedRequest,
    @Param('monitorId') monitorId: string,
    @Body(new ZodValidationPipe(toggleMonitorSchema)) body: ToggleMonitorInput,
  ) {
    const updated = await this.monitorService.toggle(
      req.workspace!.workspaceId,
      monitorId,
      body.isActive,
    );
    return ok(
      updated,
      body.isActive
        ? monitorSuccessTypes().MONITOR_RESUMED
        : monitorSuccessTypes().MONITOR_PAUSED,
    );
  }

  @Delete(':monitorId')
  @WorkspaceRoles('OWNER', 'ADMIN')
  async remove(@Req() req: AuthenticatedRequest, @Param('monitorId') monitorId: string) {
    const result = await this.monitorService.remove(
      req.workspace!.workspaceId,
      monitorId,
    );
    return ok(result, monitorSuccessTypes().MONITOR_DELETED);
  }

  @Get(':monitorId/checks')
  async listChecks(
    @Req() req: AuthenticatedRequest,
    @Param('monitorId') monitorId: string,
    @Query('limit') limit?: string,
  ) {
    const parsedLimit = limit ? Number.parseInt(limit, 10) : undefined;
    const checks = await this.monitorService.listChecks(
      req.workspace!.workspaceId,
      monitorId,
      Number.isFinite(parsedLimit) ? parsedLimit : undefined,
    );
    return ok(checks);
  }
}
