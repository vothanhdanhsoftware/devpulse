import type { Request } from 'express';
import type { WorkspaceRole } from '@devpulse/shared-types';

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

export interface AuthenticatedRequest extends Request {
  user: AuthenticatedUser;
  workspace?: WorkspaceRequestContext;
}
