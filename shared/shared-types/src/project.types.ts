export type EnvironmentType = 'DEVELOPMENT' | 'STAGING' | 'PRODUCTION';

export type ApiKeyStatus = 'ACTIVE' | 'REVOKED';

export interface EnvironmentItem {
  id: string;
  projectId: string;
  name: string;
  slug: string;
  type: EnvironmentType;
  createdAt: string;
}

export interface ProjectSummary {
  id: string;
  workspaceId: string;
  name: string;
  slug: string;
  description: string | null;
  environmentCount: number;
  apiKeyCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectDetail extends ProjectSummary {
  environments: EnvironmentItem[];
}

export interface ApiKeyItem {
  id: string;
  projectId: string;
  projectName: string;
  environmentId: string;
  environmentName: string;
  environmentType: EnvironmentType;
  name: string;
  keyPrefix: string;
  maskedKey: string;
  status: ApiKeyStatus;
  lastUsedAt: string | null;
  expiresAt: string | null;
  revokedAt: string | null;
  createdByName: string | null;
  createdAt: string;
}

export interface CreatedApiKeyResponse extends ApiKeyItem {
  plainKey: string;
}
