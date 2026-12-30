import type { DashboardOverview, IncidentItem } from '@devpulse/shared-types';

export interface DashboardSummaryCardsProps {
  overview: DashboardOverview | undefined;
}

export interface DashboardChartsProps {
  overview: DashboardOverview | undefined;
}

export interface DashboardRecentIncidentsProps {
  incidents: IncidentItem[];
  loading: boolean;
}
