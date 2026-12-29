import type { AuthSessionResponse, WorkspaceRole } from '@devpulse/shared-types';

export interface RequestClientMeta {
  userAgent?: string;
  ipAddress?: string;
}

export interface IssuedAuthResult {
  session: AuthSessionResponse;
  rawRefreshToken: string;
  refreshMaxAgeMs: number;
}

export interface CreateRegisteredAccountParams {
  email: string;
  passwordHash: string;
  fullName: string;
  workspaceName: string;
  workspaceSlug: string;
  tokenHash: string;
  expiresAt: Date;
  userAgent?: string;
  ipAddress?: string;
}

export interface CreateRefreshTokenParams {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  userAgent?: string;
  ipAddress?: string;
}

export interface UserPublicRecord {
  id: string;
  email: string;
  fullName: string;
}

export interface WorkspaceSummaryRecord {
  id: string;
  name: string;
  slug: string;
  createdAt: Date;
}

export interface WorkspaceMembershipRecord {
  role: WorkspaceRole;
  workspace: WorkspaceSummaryRecord;
}
