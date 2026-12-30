import type {
  AlertRuleItem,
  NotificationChannelItem,
  ProjectSummary,
} from '@devpulse/shared-types';

export type AlertTabKey = 'rules' | 'channels';

export interface AlertSummaryCardsProps {
  rules: AlertRuleItem[];
  channels: NotificationChannelItem[];
}

export interface AlertRuleFilterProps {
  search: string;
  onSearchChange: (value: string) => void;
  projects: ProjectSummary[];
  selectedProjectId: string | undefined;
  onProjectChange: (projectId: string | undefined) => void;
  onReset: () => void;
  hasActiveFilter: boolean;
}

export interface AlertRuleTableProps {
  rules: AlertRuleItem[];
  loading: boolean;
  deleting: boolean;
  togglingId: string | null;
  canEdit: boolean;
  canDelete: boolean;
  canCreate: boolean;
  hasActiveFilter: boolean;
  onCreateRule: () => void;
  onResetFilter: () => void;
  onToggle: (rule: AlertRuleItem) => void;
  onEdit: (rule: AlertRuleItem) => void;
  onDelete: (rule: AlertRuleItem) => Promise<boolean>;
}

export interface NotificationChannelTableProps {
  channels: NotificationChannelItem[];
  loading: boolean;
  deleting: boolean;
  testingId: string | null;
  canManage: boolean;
  onCreateChannel: () => void;
  onTest: (channel: NotificationChannelItem) => void;
  onDelete: (channel: NotificationChannelItem) => Promise<boolean>;
}

export interface NotificationChannelModalProps {
  open: boolean;
  workspaceId: string | undefined;
  onClose: () => void;
}

export interface AlertRuleModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialRule?: AlertRuleItem | null;
  workspaceId: string | undefined;
  projects: ProjectSummary[];
  channels: NotificationChannelItem[];
  onClose: () => void;
}
