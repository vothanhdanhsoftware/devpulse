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

export interface CreateGithubAccountParams {
  email: string;
  fullName: string;
  githubId: string;
  avatarUrl: string | null;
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
  avatarUrl: string | null;
  githubId?: string | null;
  passwordHash?: string | null;
  createdAt?: Date;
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

export interface GithubTokenResponse {
  access_token?: string;
  error?: string;
  error_description?: string;
}

export interface GithubUserProfile {
  id: number;
  login: string;
  name: string | null;
  email: string | null;
  avatar_url: string | null;
}

export interface GithubUserEmail {
  email: string;
  primary: boolean;
  verified: boolean;
}
