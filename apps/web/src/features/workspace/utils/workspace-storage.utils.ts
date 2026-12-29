import type { WorkspaceMembershipSummary } from '@devpulse/shared-types';
import { STORAGE_KEYS } from '../../../lib/api-client';

export function pickInitialWorkspaceId(
  workspaces: WorkspaceMembershipSummary[],
): string | null {
  if (workspaces.length === 0) {
    return null;
  }
  const saved = localStorage.getItem(STORAGE_KEYS.WORKSPACE_ID);
  if (saved && workspaces.some((ws) => ws.id === saved)) {
    return saved;
  }
  return workspaces[0].id;
}
