import type {
  IncidentItem,
  IncidentStatus,
  ProjectSummary,
} from '@devpulse/shared-types';

export interface IncidentSummaryCardsProps {
  incidents: IncidentItem[];
}

export interface IncidentFilterProps {
  search: string;
  onSearchChange: (value: string) => void;
  projects: ProjectSummary[];
  selectedProjectId: string | undefined;
  onProjectChange: (projectId: string | undefined) => void;
  selectedStatus: IncidentStatus | undefined;
  onStatusChange: (status: IncidentStatus | undefined) => void;
  onReset: () => void;
  hasActiveFilter: boolean;
}

export interface IncidentTableProps {
  incidents: IncidentItem[];
  loading: boolean;
  actingId: string | null;
  canManage: boolean;
  hasActiveFilter: boolean;
  onResetFilter: () => void;
  onAcknowledge: (incident: IncidentItem) => void;
  onResolve: (incident: IncidentItem) => void;
}
