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
  addWorkspaceMemberSchema,
  createWorkspaceSchema,
  updateWorkspaceMemberRoleSchema,
  updateWorkspaceSchema,
  type AddWorkspaceMemberInput,
  type CreateWorkspaceInput,
  type UpdateWorkspaceInput,
  type UpdateWorkspaceMemberRoleInput,
} from '@devpulse/shared-validation';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { WorkspaceRoles } from '../../common/decorators/workspace-roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { WorkspaceRoleGuard } from '../../common/guards/workspace-role.guard';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import type {
  AuthenticatedRequest,
  AuthenticatedUser,
} from '../../common/types/authenticated-request';
import { ok } from '../../common/utils/api-response';
import { WorkspaceService } from './workspace.service';

@Controller('workspaces')
@UseGuards(JwtAuthGuard)
export class WorkspaceController {
  constructor(private readonly workspaceService: WorkspaceService) {}

  @Get()
  async list(@CurrentUser() user: AuthenticatedUser) {
    const items = await this.workspaceService.listForUser(user.id);
    return ok(items);
  }

  @Post()
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(createWorkspaceSchema)) body: CreateWorkspaceInput,
  ) {
    const created = await this.workspaceService.create(user.id, body);
    return ok(created);
  }

  @Get(':workspaceId')
  @UseGuards(WorkspaceRoleGuard)
  async getById(
    @Param('workspaceId') workspaceId: string,
    @Req() req: AuthenticatedRequest,
  ) {
    const detail = await this.workspaceService.getById(
      workspaceId,
      req.workspace!.role,
    );
    return ok(detail);
  }

  @Patch(':workspaceId')
  @UseGuards(WorkspaceRoleGuard)
  @WorkspaceRoles('OWNER', 'ADMIN')
  async update(
    @Param('workspaceId') workspaceId: string,
    @Req() req: AuthenticatedRequest,
    @Body(new ZodValidationPipe(updateWorkspaceSchema)) body: UpdateWorkspaceInput,
  ) {
    const updated = await this.workspaceService.update(
      workspaceId,
      req.workspace!.role,
      body,
    );
    return ok(updated);
  }

  @Get(':workspaceId/members')
  @UseGuards(WorkspaceRoleGuard)
  async listMembers(@Param('workspaceId') workspaceId: string) {
    const members = await this.workspaceService.listMembers(workspaceId);
    return ok(members);
  }

  @Post(':workspaceId/members')
  @UseGuards(WorkspaceRoleGuard)
  @WorkspaceRoles('OWNER', 'ADMIN')
  async addMember(
    @Param('workspaceId') workspaceId: string,
    @Body(new ZodValidationPipe(addWorkspaceMemberSchema))
    body: AddWorkspaceMemberInput,
  ) {
    const created = await this.workspaceService.addMember(workspaceId, body);
    return ok(created);
  }

  @Patch(':workspaceId/members/:memberId')
  @UseGuards(WorkspaceRoleGuard)
  @WorkspaceRoles('OWNER', 'ADMIN')
  async updateMemberRole(
    @Param('workspaceId') workspaceId: string,
    @Param('memberId') memberId: string,
    @Req() req: AuthenticatedRequest,
    @Body(new ZodValidationPipe(updateWorkspaceMemberRoleSchema))
    body: UpdateWorkspaceMemberRoleInput,
  ) {
    const updated = await this.workspaceService.updateMemberRole(
      workspaceId,
      memberId,
      req.workspace!.role,
      body,
    );
    return ok(updated);
  }

  @Delete(':workspaceId/members/:memberId')
  @UseGuards(WorkspaceRoleGuard)
  @WorkspaceRoles('OWNER', 'ADMIN')
  async removeMember(
    @Param('workspaceId') workspaceId: string,
    @Param('memberId') memberId: string,
    @Req() req: AuthenticatedRequest,
  ) {
    const result = await this.workspaceService.removeMember(
      workspaceId,
      memberId,
      req.workspace!.role,
    );
    return ok(result);
  }
}
