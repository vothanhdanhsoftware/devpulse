import type {
  AuthMeResponse,
  AuthSessionResponse,
  AuthUserSummary,
  WorkspaceMembershipSummary,
} from '@devpulse/shared-types';
import type { UserPublicRecord, WorkspaceMembershipRecord } from './auth.types';

export class AuthMapper {
  static toUserSummary(record: UserPublicRecord): AuthUserSummary {
    return {
      id: record.id,
      email: record.email,
      fullName: record.fullName,
      avatarUrl: record.avatarUrl,
      hasGithub: Boolean(record.githubId),
      hasPassword: Boolean(record.passwordHash),
      createdAt: record.createdAt?.toISOString(),
    };
  }

  static toWorkspaceMembershipSummary(
    record: WorkspaceMembershipRecord,
  ): WorkspaceMembershipSummary {
    return {
      id: record.workspace.id,
      name: record.workspace.name,
      slug: record.workspace.slug,
      role: record.role,
      createdAt: record.workspace.createdAt.toISOString(),
    };
  }

  static toWorkspaceMembershipList(
    records: WorkspaceMembershipRecord[],
  ): WorkspaceMembershipSummary[] {
    return records.map((item) => AuthMapper.toWorkspaceMembershipSummary(item));
  }

  static toAuthMeResponse(
    user: UserPublicRecord,
    memberships: WorkspaceMembershipRecord[],
  ): AuthMeResponse {
    return {
      user: AuthMapper.toUserSummary(user),
      workspaces: AuthMapper.toWorkspaceMembershipList(memberships),
    };
  }

  static toAuthSessionResponse(
    accessToken: string,
    user: UserPublicRecord,
    memberships: WorkspaceMembershipRecord[],
  ): AuthSessionResponse {
    return {
      accessToken,
      user: AuthMapper.toUserSummary(user),
      workspaces: AuthMapper.toWorkspaceMembershipList(memberships),
    };
  }
}
