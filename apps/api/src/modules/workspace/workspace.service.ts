import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { generateShortHex, workspaceErrorTypes } from '@common';
import type {
  WorkspaceDetail,
  WorkspaceMemberItem,
  WorkspaceRole,
} from '@devpulse/shared-types';
import { slugify } from '@devpulse/shared-utils';
import type {
  AddWorkspaceMemberInput,
  CreateWorkspaceInput,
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
