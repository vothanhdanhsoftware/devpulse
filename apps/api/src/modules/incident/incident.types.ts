import type { EnvironmentType, IncidentStatus } from '@devpulse/shared-types';

export interface IncidentRecord {
  id: string;
  monitorId: string;
  status: IncidentStatus;
  title: string;
  cause: string | null;
  startedAt: Date;
  acknowledgedAt: Date | null;
  resolvedAt: Date | null;
  monitor: {
    name: string;
    url: string;
    projectId: string;
    environmentId: string;
    project: {
      name: string;
    };
    environment: {
      name: string;
      type: EnvironmentType;
    };
  };
}

export interface ListIncidentsFilter {
  status?: IncidentStatus;
  projectId?: string;
  monitorId?: string;
  search?: string;
}
