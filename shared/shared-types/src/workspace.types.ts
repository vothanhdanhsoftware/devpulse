export type WorkspaceRole = 'OWNER' | 'ADMIN' | 'MEMBER' | 'VIEWER';

export interface WorkspaceMembershipSummary {
  id: string;
  name: string;
  slug: string;
  role: WorkspaceRole;
  createdAt: string;
}

export interface WorkspaceDetail extends WorkspaceMembershipSummary {
  memberCount: number;
  projectCount: number;
}

export interface WorkspaceMemberItem {
  id: string;
  userId: string;
  email: string;
  fullName: string;
  role: WorkspaceRole;
  createdAt: string;
}

export type WorkspaceInviteInvalidReason =
  'NOT_FOUND' | 'REVOKED' | 'EXPIRED' | 'EXHAUSTED';

export interface WorkspaceInviteItem {
  id: string;
  workspaceId: string;
  token: string;
  role: WorkspaceRole;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string;
  revokedAt: string | null;
  createdByName: string | null;
  createdAt: string;
  isActive: boolean;
}

export interface WorkspaceInvitePreview {
  workspaceName: string | null;
  workspaceSlug: string | null;
  role: WorkspaceRole | null;
  expiresAt: string | null;
  isValid: boolean;
  reason?: WorkspaceInviteInvalidReason;
}

export interface AcceptWorkspaceInviteResponse {
  workspaceId: string;
  workspaceName: string;
  role: WorkspaceRole;
  alreadyMember: boolean;
}
