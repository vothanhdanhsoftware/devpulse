import type { ApiKeyItem, ApiKeyStatus, ProjectSummary } from '@devpulse/shared-types';

export interface ApiKeySummaryCardsProps {
  apiKeys: ApiKeyItem[];
  totalProjects: number;
}

export interface ApiKeyFilterProps {
  search: string;
  onSearchChange: (value: string) => void;
  projects: ProjectSummary[];
  selectedProjectId: string | undefined;
  onProjectChange: (projectId: string | undefined) => void;
  selectedStatus: ApiKeyStatus | undefined;
  onStatusChange: (status: ApiKeyStatus | undefined) => void;
  onReset: () => void;
  hasActiveFilter: boolean;
}

export interface ApiKeyTableProps {
  apiKeys: ApiKeyItem[];
  loading: boolean;
  revoking: boolean;
  canManageKeys: boolean;
  canCreateKey: boolean;
  hasActiveFilter: boolean;
  onCreateKey: () => void;
  onResetFilter: () => void;
  onRevoke: (item: ApiKeyItem) => Promise<boolean>;
}

export interface ApiKeyCreateModalProps {
  open: boolean;
  workspaceId: string | undefined;
  projects: ProjectSummary[];
  onClose: () => void;
  onCreated: (plainKey: string) => void;
}

export interface ApiKeyRevealModalProps {
  plainKey: string | null;
  onClose: () => void;
}
