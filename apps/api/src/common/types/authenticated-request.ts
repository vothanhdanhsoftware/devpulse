import type { Request } from 'express';
import type { EnvironmentType, WorkspaceRole } from '@devpulse/shared-types';

export interface AccessTokenPayload {
  sub: string;
  email: string;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
}

export interface WorkspaceRequestContext {
  workspaceId: string;
  role: WorkspaceRole;
}

export interface ApiKeyRequestContext {
  apiKeyId: string;
  workspaceId: string;
  projectId: string;
  environmentId: string;
  environmentType: EnvironmentType;
}

export interface AuthenticatedRequest extends Request {
  user: AuthenticatedUser;
  workspace?: WorkspaceRequestContext;
  apiKey?: ApiKeyRequestContext;
}
