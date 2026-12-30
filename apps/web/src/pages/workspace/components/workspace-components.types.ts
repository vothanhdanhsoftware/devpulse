import type { WorkspaceMemberItem, WorkspaceRole } from '@devpulse/shared-types';

export type AssignableWorkspaceRole = Exclude<WorkspaceRole, 'OWNER'>;

export interface WorkspaceSummaryCardsProps {
  members: WorkspaceMemberItem[];
  callerRole: WorkspaceRole;
}

export interface WorkspaceMemberFilterProps {
  search: string;
  onSearchChange: (value: string) => void;
  selectedRole: WorkspaceRole | undefined;
  onRoleChange: (role: WorkspaceRole | undefined) => void;
  onReset: () => void;
  hasActiveFilter: boolean;
}

export interface WorkspaceMemberTableProps {
  members: WorkspaceMemberItem[];
  loading: boolean;
  currentUserId: string | undefined;
  callerRole: WorkspaceRole;
  canManageWorkspace: boolean;
  hasActiveFilter: boolean;
  onInvite: () => void;
  onResetFilter: () => void;
  onChangeRole: (member: WorkspaceMemberItem, nextRole: AssignableWorkspaceRole) => void;
  onRemoveMember: (member: WorkspaceMemberItem) => void;
}

export interface WorkspaceInviteModalProps {
  open: boolean;
  workspaceId: string | undefined;
  callerRole: WorkspaceRole;
  onClose: () => void;
}

export interface WorkspaceRenameModalProps {
  open: boolean;
  workspaceId: string | undefined;
  currentName: string;
  onClose: () => void;
}

export interface WorkspaceInvitesDrawerProps {
  open: boolean;
  workspaceId: string | undefined;
  callerRole: WorkspaceRole;
  onClose: () => void;
}
