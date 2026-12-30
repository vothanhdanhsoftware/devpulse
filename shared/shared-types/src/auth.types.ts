import type { WorkspaceMembershipSummary } from './workspace.types';

export interface AuthUserSummary {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string | null;
  hasGithub?: boolean;
  hasPassword?: boolean;
  createdAt?: string;
}

export interface AuthSessionResponse {
  accessToken: string;
  user: AuthUserSummary;
  workspaces: WorkspaceMembershipSummary[];
}

export interface AuthMeResponse {
  user: AuthUserSummary;
  workspaces: WorkspaceMembershipSummary[];
}
