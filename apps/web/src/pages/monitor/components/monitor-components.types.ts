import type { MonitorItem, MonitorStatus, ProjectSummary } from '@devpulse/shared-types';

export interface MonitorSummaryCardsProps {
  monitors: MonitorItem[];
}

export interface MonitorFilterProps {
  search: string;
  onSearchChange: (value: string) => void;
  projects: ProjectSummary[];
  selectedProjectId: string | undefined;
  onProjectChange: (projectId: string | undefined) => void;
  selectedStatus: MonitorStatus | undefined;
  onStatusChange: (status: MonitorStatus | undefined) => void;
  onReset: () => void;
  hasActiveFilter: boolean;
}

export interface MonitorTableProps {
  monitors: MonitorItem[];
  loading: boolean;
  deleting: boolean;
  togglingId: string | null;
  canEdit: boolean;
  canDelete: boolean;
  canCreate: boolean;
  hasActiveFilter: boolean;
  onCreateMonitor: () => void;
  onResetFilter: () => void;
  onViewDetail: (monitor: MonitorItem) => void;
  onToggle: (monitor: MonitorItem) => void;
  onEdit: (monitor: MonitorItem) => void;
  onDelete: (monitor: MonitorItem) => Promise<boolean>;
}

export interface MonitorModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialMonitor?: MonitorItem | null;
  workspaceId: string | undefined;
  projects: ProjectSummary[];
  onClose: () => void;
}

export interface MonitorDetailDrawerProps {
  monitor: MonitorItem | null;
  workspaceId: string | undefined;
  canEdit: boolean;
  toggling: boolean;
  onToggle: (monitor: MonitorItem) => void;
  onClose: () => void;
}
