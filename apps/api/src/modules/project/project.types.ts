import type { EnvironmentType } from '@devpulse/shared-types';

export interface EnvironmentRecord {
  id: string;
  projectId: string;
  name: string;
  slug: string;
  type: EnvironmentType;
  createdAt: Date;
}

export interface ProjectSummaryRecord {
  id: string;
  workspaceId: string;
  name: string;
  slug: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
  _count: {
    environments: number;
    apiKeys: number;
  };
}

export interface ProjectDetailRecord extends ProjectSummaryRecord {
  environments: EnvironmentRecord[];
}
