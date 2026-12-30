import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { generateSecureToken, generateShortHex, workspaceErrorTypes } from '@common';
import type {
  AcceptWorkspaceInviteResponse,
  WorkspaceDetail,
  WorkspaceInviteItem,
  WorkspaceInvitePreview,
  WorkspaceMemberItem,
  WorkspaceRole,
} from '@devpulse/shared-types';
import { slugify } from '@devpulse/shared-utils';
import type {
  AddWorkspaceMemberInput,
  CreateWorkspaceInput,
  CreateWorkspaceInviteInput,
  UpdateWorkspaceInput,
  UpdateWorkspaceMemberRoleInput,
} from '@devpulse/shared-validation';
import { WorkspaceMapper } from './workspace.mapper';
import { WorkspaceRepository } from './workspace.repository';

@Injectable()
export class WorkspaceService {
  constructor(private readonly workspaceRepository: WorkspaceRepository) {}

  async listForUser(userId: string): Promise<WorkspaceDetail[]> {
    const records = await this.workspaceRepository.listForUser(userId);
    return WorkspaceMapper.toWorkspaceDetailList(records);
  }

  async create(userId: string, input: CreateWorkspaceInput): Promise<WorkspaceDetail> {
    const slug = input.slug
      ? await this.assertSlugAvailable(input.slug)
      : await this.generateUniqueSlug(input.name);

    const created = await this.workspaceRepository.createWithOwner(
      userId,
      input.name,
      slug,
    );
    return WorkspaceMapper.toWorkspaceDetail(created, 'OWNER');
  }

  async getById(
    workspaceId: string,
    callerRole: WorkspaceRole,
  ): Promise<WorkspaceDetail> {
    const workspace = await this.workspaceRepository.findById(workspaceId);

    if (!workspace) {
      throw new NotFoundException(workspaceErrorTypes().WORKSPACE_NOT_FOUND);
    }

    return WorkspaceMapper.toWorkspaceDetail(workspace, callerRole);
  }

  async update(
    workspaceId: string,
    callerRole: WorkspaceRole,
    input: UpdateWorkspaceInput,
  ): Promise<WorkspaceDetail> {
    const workspace = await this.workspaceRepository.updateName(workspaceId, input.name);
    return WorkspaceMapper.toWorkspaceDetail(workspace, callerRole);
  }

  async listMembers(workspaceId: string): Promise<WorkspaceMemberItem[]> {
    const records = await this.workspaceRepository.listMembers(workspaceId);
    return WorkspaceMapper.toWorkspaceMemberList(records);
  }

  async addMember(
    workspaceId: string,
    input: AddWorkspaceMemberInput,
  ): Promise<WorkspaceMemberItem> {
    const targetUser = await this.workspaceRepository.findActiveUserByEmail(input.email);

    if (!targetUser) {
      throw new NotFoundException(workspaceErrorTypes().WORKSPACE_MEMBER_USER_NOT_FOUND);
    }

    const existingRole = await this.workspaceRepository.findMemberRole(
      workspaceId,
      targetUser.id,
    );

    if (existingRole) {
      throw new ConflictException(workspaceErrorTypes().WORKSPACE_MEMBER_ALREADY_EXISTS);
    }

    const created = await this.workspaceRepository.createMember(
      workspaceId,
      targetUser.id,
      input.role,
    );
    return WorkspaceMapper.toWorkspaceMemberItem(created);
  }

  async updateMemberRole(
    workspaceId: string,
    memberId: string,
    callerRole: WorkspaceRole,
    input: UpdateWorkspaceMemberRoleInput,
  ): Promise<WorkspaceMemberItem> {
    const target = await this.workspaceRepository.findMemberInWorkspace(
      workspaceId,
      memberId,
    );

    if (!target) {
      throw new NotFoundException(workspaceErrorTypes().WORKSPACE_MEMBER_NOT_FOUND);
    }

    if (target.role === 'OWNER') {
      throw new ForbiddenException(workspaceErrorTypes().WORKSPACE_CANNOT_MODIFY_OWNER);
    }

    if (callerRole === 'ADMIN' && (target.role === 'ADMIN' || input.role === 'ADMIN')) {
      throw new ForbiddenException(
        workspaceErrorTypes().WORKSPACE_ONLY_OWNER_MANAGES_ADMIN,
      );
    }

    const updated = await this.workspaceRepository.updateMemberRole(
      target.id,
      input.role,
    );
    return WorkspaceMapper.toWorkspaceMemberItem(updated);
  }

  async removeMember(
    workspaceId: string,
    memberId: string,
    callerRole: WorkspaceRole,
  ): Promise<{ removedId: string }> {
    const target = await this.workspaceRepository.findMemberInWorkspace(
      workspaceId,
      memberId,
    );

    if (!target) {
      throw new NotFoundException(workspaceErrorTypes().WORKSPACE_MEMBER_NOT_FOUND);
    }

    if (target.role === 'OWNER') {
      throw new ForbiddenException(workspaceErrorTypes().WORKSPACE_CANNOT_MODIFY_OWNER);
    }

    if (callerRole === 'ADMIN' && target.role === 'ADMIN') {
      throw new ForbiddenException(
        workspaceErrorTypes().WORKSPACE_ONLY_OWNER_MANAGES_ADMIN,
      );
    }

    await this.workspaceRepository.deleteMember(target.id);

    return { removedId: target.id };
  }

  async listInvites(workspaceId: string): Promise<WorkspaceInviteItem[]> {
    const records = await this.workspaceRepository.listInvites(workspaceId);
    return WorkspaceMapper.toWorkspaceInviteList(records);
  }

  async createInvite(
    workspaceId: string,
    createdById: string,
    callerRole: WorkspaceRole,
    input: CreateWorkspaceInviteInput,
  ): Promise<WorkspaceInviteItem> {
    if (callerRole === 'ADMIN' && input.role === 'ADMIN') {
      throw new ForbiddenException(
        workspaceErrorTypes().WORKSPACE_ONLY_OWNER_MANAGES_ADMIN,
      );
    }

    const expiresAt = new Date(Date.now() + input.expiresInHours * 60 * 60 * 1000);
    const created = await this.workspaceRepository.createInvite({
      workspaceId,
      createdById,
      token: generateSecureToken(24),
      role: input.role,
      maxUses: input.maxUses ?? null,
      expiresAt,
    });

    return WorkspaceMapper.toWorkspaceInviteItem(created);
  }

  async revokeInvite(
    workspaceId: string,
    inviteId: string,
  ): Promise<WorkspaceInviteItem> {
    const existing = await this.workspaceRepository.findInviteInWorkspace(
      workspaceId,
      inviteId,
    );
    if (!existing) {
      throw new NotFoundException(workspaceErrorTypes().WORKSPACE_INVITE_NOT_FOUND);
    }

    const revoked = await this.workspaceRepository.revokeInvite(existing.id, new Date());
    return WorkspaceMapper.toWorkspaceInviteItem(revoked);
  }

  async previewInvite(token: string): Promise<WorkspaceInvitePreview> {
    const record = await this.workspaceRepository.findInviteByToken(token);
    return WorkspaceMapper.toWorkspaceInvitePreview(record);
  }

  async acceptInvite(
    token: string,
    userId: string,
  ): Promise<AcceptWorkspaceInviteResponse> {
    const record = await this.workspaceRepository.findInviteByToken(token);
    const preview = WorkspaceMapper.toWorkspaceInvitePreview(record);

    if (!record || !preview.isValid) {
      throw new BadRequestException(workspaceErrorTypes().WORKSPACE_INVITE_INVALID);
    }

    const { alreadyMember, finalRole } = await this.workspaceRepository.acceptInvite(
      record.id,
      record.workspaceId,
      userId,
      record.role,
    );

    return {
      workspaceId: record.workspace.id,
      workspaceName: record.workspace.name,
      role: finalRole,
      alreadyMember,
    };
  }

  private async assertSlugAvailable(slug: string): Promise<string> {
    const exists = await this.workspaceRepository.slugExists(slug);
    if (exists) {
      throw new ConflictException(workspaceErrorTypes().WORKSPACE_SLUG_TAKEN);
    }
    return slug;
  }

  private async generateUniqueSlug(name: string): Promise<string> {
    const base = slugify(name) || 'workspace';
    const exists = await this.workspaceRepository.slugExists(base);
    if (!exists) {
      return base;
    }
    return `${base}-${generateShortHex(2)}`;
  }
}
