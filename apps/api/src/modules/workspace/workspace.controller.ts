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
  CurrentUser,
  JwtAuthGuard,
  ok,
  WorkspaceRoleGuard,
  WorkspaceRoles,
  workspaceSuccessTypes,
  ZodValidationPipe,
  type AuthenticatedRequest,
  type AuthenticatedUser,
} from '@common';
import {
  addWorkspaceMemberSchema,
  createWorkspaceInviteSchema,
  createWorkspaceSchema,
  updateWorkspaceMemberRoleSchema,
  updateWorkspaceSchema,
  type AddWorkspaceMemberInput,
  type CreateWorkspaceInput,
  type CreateWorkspaceInviteInput,
  type UpdateWorkspaceInput,
  type UpdateWorkspaceMemberRoleInput,
} from '@devpulse/shared-validation';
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
    @Body(new ZodValidationPipe(createWorkspaceSchema))
    body: CreateWorkspaceInput,
  ) {
    const created = await this.workspaceService.create(user.id, body);
    return ok(created, workspaceSuccessTypes().WORKSPACE_CREATED);
  }

  @Get(':workspaceId')
  @UseGuards(WorkspaceRoleGuard)
  async getById(
    @Param('workspaceId') workspaceId: string,
    @Req() req: AuthenticatedRequest,
  ) {
    const detail = await this.workspaceService.getById(workspaceId, req.workspace!.role);
    return ok(detail);
  }

  @Patch(':workspaceId')
  @UseGuards(WorkspaceRoleGuard)
  @WorkspaceRoles('OWNER', 'ADMIN')
  async update(
    @Param('workspaceId') workspaceId: string,
    @Req() req: AuthenticatedRequest,
    @Body(new ZodValidationPipe(updateWorkspaceSchema))
    body: UpdateWorkspaceInput,
  ) {
    const updated = await this.workspaceService.update(
      workspaceId,
      req.workspace!.role,
      body,
    );
    return ok(updated, workspaceSuccessTypes().WORKSPACE_UPDATED);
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
    return ok(created, workspaceSuccessTypes().WORKSPACE_MEMBER_ADDED);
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
    return ok(updated, workspaceSuccessTypes().WORKSPACE_MEMBER_ROLE_UPDATED);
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
    return ok(result, workspaceSuccessTypes().WORKSPACE_MEMBER_REMOVED);
  }

  @Get(':workspaceId/invites')
  @UseGuards(WorkspaceRoleGuard)
  @WorkspaceRoles('OWNER', 'ADMIN')
  async listInvites(@Param('workspaceId') workspaceId: string) {
    const invites = await this.workspaceService.listInvites(workspaceId);
    return ok(invites);
  }

  @Post(':workspaceId/invites')
  @UseGuards(WorkspaceRoleGuard)
  @WorkspaceRoles('OWNER', 'ADMIN')
  async createInvite(
    @Param('workspaceId') workspaceId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: AuthenticatedRequest,
    @Body(new ZodValidationPipe(createWorkspaceInviteSchema))
    body: CreateWorkspaceInviteInput,
  ) {
    const created = await this.workspaceService.createInvite(
      workspaceId,
      user.id,
      req.workspace!.role,
      body,
    );
    return ok(created, workspaceSuccessTypes().WORKSPACE_INVITE_CREATED);
  }

  @Delete(':workspaceId/invites/:inviteId')
  @UseGuards(WorkspaceRoleGuard)
  @WorkspaceRoles('OWNER', 'ADMIN')
  async revokeInvite(
    @Param('workspaceId') workspaceId: string,
    @Param('inviteId') inviteId: string,
  ) {
    const revoked = await this.workspaceService.revokeInvite(workspaceId, inviteId);
    return ok(revoked, workspaceSuccessTypes().WORKSPACE_INVITE_REVOKED);
  }
}
