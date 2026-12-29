import type {
  WorkspaceDetail,
  WorkspaceMemberItem,
  WorkspaceRole,
} from '@devpulse/shared-types';
import type {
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
    return records.map((item) =>
      WorkspaceMapper.toWorkspaceDetailFromMembership(item),
    );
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
}
