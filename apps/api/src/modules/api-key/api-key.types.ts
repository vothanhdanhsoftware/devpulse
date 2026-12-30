import type { ApiKeyStatus, EnvironmentType } from '@devpulse/shared-types';

export interface ApiKeyWithRelationsRecord {
  id: string;
  projectId: string;
  environmentId: string;
  name: string;
  keyPrefix: string;
  status: ApiKeyStatus;
  lastUsedAt: Date | null;
  expiresAt: Date | null;
  revokedAt: Date | null;
  createdAt: Date;
  project: {
    name: string;
    workspaceId: string;
  };
  environment: {
    name: string;
    type: EnvironmentType;
  };
  createdBy: {
    fullName: string;
  } | null;
}

export interface ApiKeyAuthRecord {
  id: string;
  projectId: string;
  environmentId: string;
  status: ApiKeyStatus;
  expiresAt: Date | null;
  project: {
    workspaceId: string;
  };
  environment: {
    type: EnvironmentType;
  };
}

export interface CreateApiKeyRecordParams {
  projectId: string;
  environmentId: string;
  createdById: string;
  name: string;
  keyPrefix: string;
  keyHash: string;
  expiresAt: Date | null;
}
