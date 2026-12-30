import type { ProjectSummary } from '@devpulse/shared-types';

export type ProjectSortBy = 'newest' | 'oldest' | 'nameAsc' | 'mostEnvs';

export interface ProjectSummaryCardsProps {
  projects: ProjectSummary[];
}

export interface ProjectFilterProps {
  search: string;
  sortBy: ProjectSortBy;
  onSearchChange: (value: string) => void;
  onSortChange: (value: ProjectSortBy) => void;
  onReset: () => void;
  hasActiveFilter: boolean;
}

export interface ProjectTableProps {
  projects: ProjectSummary[];
  loading: boolean;
  deleting: boolean;
  canEdit: boolean;
  canDelete: boolean;
  hasActiveFilter: boolean;
  onCreateProject: () => void;
  onResetFilter: () => void;
  onViewEnvironments: (project: ProjectSummary) => void;
  onViewApiKeys: (project: ProjectSummary) => void;
  onEdit: (project: ProjectSummary) => void;
  onDelete: (project: ProjectSummary) => Promise<boolean>;
}

export interface ProjectModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialProject?: ProjectSummary | null;
  workspaceId: string | undefined;
  onClose: () => void;
}

export interface ProjectEnvironmentsDrawerProps {
  project: ProjectSummary | null;
  workspaceId: string | undefined;
  canEdit: boolean;
  onClose: () => void;
}
