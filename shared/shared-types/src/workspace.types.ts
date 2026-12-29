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
