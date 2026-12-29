import type {
  WorkspaceDetail,
  WorkspaceInviteItem,
  WorkspaceInvitePreview,
  WorkspaceMemberItem,
  WorkspaceRole,
} from '@devpulse/shared-types';
import type {
  WorkspaceInviteRecord,
  WorkspaceMemberWithUserRecord,
  WorkspaceMembershipWithCountsRecord,
  WorkspaceWithCountsRecord,
} from './workspace.types';

export class WorkspaceMapper {
  static toWorkspaceDetail(
    workspace: WorkspaceWithCountsRecord,
    role: WorkspaceRole,
  ): WorkspaceDetail {
    return {
      id: workspace.id,
      name: workspace.name,
      slug: workspace.slug,
      role,
      memberCount: workspace._count.members,
      projectCount: workspace._count.projects,
      createdAt: workspace.createdAt.toISOString(),
    };
  }

  static toWorkspaceDetailFromMembership(
    record: WorkspaceMembershipWithCountsRecord,
  ): WorkspaceDetail {
    return WorkspaceMapper.toWorkspaceDetail(record.workspace, record.role);
  }

  static toWorkspaceDetailList(
    records: WorkspaceMembershipWithCountsRecord[],
  ): WorkspaceDetail[] {
    return records.map((item) => WorkspaceMapper.toWorkspaceDetailFromMembership(item));
  }

  static toWorkspaceMemberItem(
    record: WorkspaceMemberWithUserRecord,
  ): WorkspaceMemberItem {
    return {
      id: record.id,
      userId: record.userId,
      email: record.user.email,
      fullName: record.user.fullName,
      role: record.role,
      createdAt: record.createdAt.toISOString(),
    };
  }

  static toWorkspaceMemberList(
    records: WorkspaceMemberWithUserRecord[],
  ): WorkspaceMemberItem[] {
    return records.map((item) => WorkspaceMapper.toWorkspaceMemberItem(item));
  }

  static toWorkspaceInviteItem(
    record: WorkspaceInviteRecord,
    now: Date = new Date(),
  ): WorkspaceInviteItem {
    const isExpired = record.expiresAt.getTime() <= now.getTime();
    const isExhausted = record.maxUses !== null && record.usedCount >= record.maxUses;
    const isActive = !record.revokedAt && !isExpired && !isExhausted;

    return {
      id: record.id,
      workspaceId: record.workspaceId,
      token: record.token,
      role: record.role,
      maxUses: record.maxUses,
      usedCount: record.usedCount,
      expiresAt: record.expiresAt.toISOString(),
      revokedAt: record.revokedAt ? record.revokedAt.toISOString() : null,
      createdByName: record.createdBy?.fullName ?? null,
      createdAt: record.createdAt.toISOString(),
      isActive,
    };
  }

  static toWorkspaceInviteList(records: WorkspaceInviteRecord[]): WorkspaceInviteItem[] {
    const now = new Date();
    return records.map((item) => WorkspaceMapper.toWorkspaceInviteItem(item, now));
  }

  static toWorkspaceInvitePreview(
    record: WorkspaceInviteRecord | null,
    now: Date = new Date(),
  ): WorkspaceInvitePreview {
    if (!record) {
      return {
        workspaceName: null,
        workspaceSlug: null,
        role: null,
        expiresAt: null,
        isValid: false,
        reason: 'NOT_FOUND',
      };
    }

    if (record.revokedAt) {
      return {
        workspaceName: record.workspace.name,
        workspaceSlug: record.workspace.slug,
        role: record.role,
        expiresAt: record.expiresAt.toISOString(),
        isValid: false,
        reason: 'REVOKED',
      };
    }

    if (record.expiresAt.getTime() <= now.getTime()) {
      return {
        workspaceName: record.workspace.name,
        workspaceSlug: record.workspace.slug,
        role: record.role,
        expiresAt: record.expiresAt.toISOString(),
        isValid: false,
        reason: 'EXPIRED',
      };
    }

    if (record.maxUses !== null && record.usedCount >= record.maxUses) {
      return {
        workspaceName: record.workspace.name,
        workspaceSlug: record.workspace.slug,
        role: record.role,
        expiresAt: record.expiresAt.toISOString(),
        isValid: false,
        reason: 'EXHAUSTED',
      };
    }

    return {
      workspaceName: record.workspace.name,
      workspaceSlug: record.workspace.slug,
      role: record.role,
      expiresAt: record.expiresAt.toISOString(),
      isValid: true,
    };
  }
}
