import type {
  ErrorGroupItem,
  ErrorGroupStatus,
  HttpRouteMetricSummary,
  TelemetryOverview,
} from '@devpulse/shared-types';

export type TelemetryTabKey = 'routes' | 'errors';

export interface TelemetrySummaryCardsProps {
  overview: TelemetryOverview | undefined;
}

export interface TelemetryChartsProps {
  overview: TelemetryOverview | undefined;
}

export interface TelemetryRoutesTableProps {
  routes: HttpRouteMetricSummary[];
  loading: boolean;
  hasActiveFilter: boolean;
  onResetFilter: () => void;
}

export interface TelemetryErrorsTableProps {
  errors: ErrorGroupItem[];
  loading: boolean;
  actingId: string | null;
  canManage: boolean;
  hasActiveFilter: boolean;
  onResetFilter: () => void;
  onSelectError: (error: ErrorGroupItem) => void;
  onChangeStatus: (error: ErrorGroupItem, status: ErrorGroupStatus) => void;
}

export interface TelemetryErrorDrawerProps {
  error: ErrorGroupItem | null;
  canManage: boolean;
  acting: boolean;
  onChangeStatus: (error: ErrorGroupItem, status: ErrorGroupStatus) => void;
  onClose: () => void;
}
