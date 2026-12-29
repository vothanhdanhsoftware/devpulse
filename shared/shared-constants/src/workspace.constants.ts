import type { WorkspaceRole } from '@devpulse/shared-types';

export const WORKSPACE_ROLE_WEIGHT: Record<WorkspaceRole, number> = {
  OWNER: 40,
  ADMIN: 30,
  MEMBER: 20,
  VIEWER: 10,
};
