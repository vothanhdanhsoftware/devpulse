export const QUERY_KEYS = {
  health: ['health'] as const,
  authMe: ['auth', 'me'] as const,
  workspaces: ['workspaces'] as const,
  workspaceMembers: (workspaceId: string) =>
    ['workspaces', workspaceId, 'members'] as const,
} as const;
