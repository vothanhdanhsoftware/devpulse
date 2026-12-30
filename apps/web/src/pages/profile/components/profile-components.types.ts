import type { AuthUserSummary, WorkspaceMembershipSummary } from '@devpulse/shared-types';

export interface ProfileCoverCardProps {
  user: AuthUserSummary;
  workspaceCount: number;
}

export interface ProfileInfoCardProps {
  user: AuthUserSummary;
  onUpdated: () => Promise<void>;
}

export interface ProfileSecurityCardProps {
  user: AuthUserSummary;
  onUpdated: () => Promise<void>;
}

export interface ProfileWorkspacesCardProps {
  workspaces: WorkspaceMembershipSummary[];
  currentWorkspaceId: string | null;
  onSelectWorkspace: (workspaceId: string) => void;
}
