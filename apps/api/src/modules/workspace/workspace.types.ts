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
