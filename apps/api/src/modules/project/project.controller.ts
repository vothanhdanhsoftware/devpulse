import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  JwtAuthGuard,
  ok,
  projectSuccessTypes,
  WorkspaceRoleGuard,
  WorkspaceRoles,
  ZodValidationPipe,
  type AuthenticatedRequest,
} from '@common';
import {
  createEnvironmentSchema,
  createProjectSchema,
  updateProjectSchema,
  type CreateEnvironmentInput,
  type CreateProjectInput,
  type UpdateProjectInput,
} from '@devpulse/shared-validation';
import { ProjectService } from './project.service';

@Controller('projects')
@UseGuards(JwtAuthGuard, WorkspaceRoleGuard)
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Get()
  async list(@Req() req: AuthenticatedRequest) {
    const items = await this.projectService.list(req.workspace!.workspaceId);
    return ok(items);
  }

  @Post()
  @WorkspaceRoles('OWNER', 'ADMIN', 'MEMBER')
  async create(
    @Req() req: AuthenticatedRequest,
    @Body(new ZodValidationPipe(createProjectSchema)) body: CreateProjectInput,
  ) {
    const created = await this.projectService.create(req.workspace!.workspaceId, body);
    return ok(created, projectSuccessTypes().PROJECT_CREATED);
  }

  @Get(':projectId')
  async getById(@Req() req: AuthenticatedRequest, @Param('projectId') projectId: string) {
    const detail = await this.projectService.getById(
      req.workspace!.workspaceId,
      projectId,
    );
    return ok(detail);
  }

  @Patch(':projectId')
  @WorkspaceRoles('OWNER', 'ADMIN', 'MEMBER')
  async update(
    @Req() req: AuthenticatedRequest,
    @Param('projectId') projectId: string,
    @Body(new ZodValidationPipe(updateProjectSchema)) body: UpdateProjectInput,
  ) {
    const updated = await this.projectService.update(
      req.workspace!.workspaceId,
      projectId,
      body,
    );
    return ok(updated, projectSuccessTypes().PROJECT_UPDATED);
  }

  @Delete(':projectId')
  @WorkspaceRoles('OWNER', 'ADMIN')
  async remove(@Req() req: AuthenticatedRequest, @Param('projectId') projectId: string) {
    const result = await this.projectService.remove(
      req.workspace!.workspaceId,
      projectId,
    );
    return ok(result, projectSuccessTypes().PROJECT_DELETED);
  }

  @Get(':projectId/environments')
  async listEnvironments(
    @Req() req: AuthenticatedRequest,
    @Param('projectId') projectId: string,
  ) {
    const items = await this.projectService.listEnvironments(
      req.workspace!.workspaceId,
      projectId,
    );
    return ok(items);
  }

  @Post(':projectId/environments')
  @WorkspaceRoles('OWNER', 'ADMIN', 'MEMBER')
  async createEnvironment(
    @Req() req: AuthenticatedRequest,
    @Param('projectId') projectId: string,
    @Body(new ZodValidationPipe(createEnvironmentSchema)) body: CreateEnvironmentInput,
  ) {
    const created = await this.projectService.createEnvironment(
      req.workspace!.workspaceId,
      projectId,
      body,
    );
    return ok(created, projectSuccessTypes().ENVIRONMENT_CREATED);
  }
}
