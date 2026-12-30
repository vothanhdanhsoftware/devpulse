import type { WorkspaceRole } from '@devpulse/shared-types';

export interface WorkspaceWithCountsRecord {
  id: string;
  name: string;
  slug: string;
  createdAt: Date;
  _count: {
    members: number;
    projects: number;
  };
}

export interface WorkspaceMembershipWithCountsRecord {
  role: WorkspaceRole;
  workspace: WorkspaceWithCountsRecord;
}

export interface WorkspaceMemberWithUserRecord {
  id: string;
  userId: string;
  role: WorkspaceRole;
  createdAt: Date;
  user: {
    email: string;
    fullName: string;
  };
}

export interface WorkspaceInviteRecord {
  id: string;
  workspaceId: string;
  token: string;
  role: WorkspaceRole;
  maxUses: number | null;
  usedCount: number;
  expiresAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
  createdBy: {
    fullName: string;
  } | null;
  workspace: {
    id: string;
    name: string;
    slug: string;
  };
}
