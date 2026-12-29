import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  AddWorkspaceMemberInput,
  CreateWorkspaceInput,
  CreateWorkspaceInviteInput,
  UpdateWorkspaceInput,
  UpdateWorkspaceMemberRoleInput,
} from '@devpulse/shared-validation';
import {
  acceptWorkspaceInviteApi,
  addWorkspaceMemberApi,
  createWorkspaceApi,
  createWorkspaceInviteApi,
  listWorkspaceInvitesApi,
  listWorkspaceMembersApi,
  previewWorkspaceInviteApi,
  removeWorkspaceMemberApi,
  revokeWorkspaceInviteApi,
  updateWorkspaceApi,
  updateWorkspaceMemberRoleApi,
} from '../apis';
import { QUERY_KEYS } from '../configs';

export function useWorkspaceMembersQuery(workspaceId: string | undefined) {
  return useQuery({
    queryKey: QUERY_KEYS.workspaceMembers(workspaceId ?? ''),
    queryFn: () => listWorkspaceMembersApi(workspaceId!),
    enabled: Boolean(workspaceId),
  });
}

export function useCreateWorkspaceMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateWorkspaceInput) => createWorkspaceApi(payload),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: QUERY_KEYS.workspaces }),
        qc.invalidateQueries({ queryKey: QUERY_KEYS.authMe }),
      ]);
    },
  });
}

export function useUpdateWorkspaceMutation(workspaceId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateWorkspaceInput) =>
      updateWorkspaceApi(workspaceId!, payload),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: QUERY_KEYS.workspaces }),
        qc.invalidateQueries({ queryKey: QUERY_KEYS.authMe }),
      ]);
    },
  });
}

export function useAddWorkspaceMemberMutation(workspaceId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: AddWorkspaceMemberInput) =>
      addWorkspaceMemberApi(workspaceId!, payload),
    onSuccess: () => {
      if (workspaceId) {
        void qc.invalidateQueries({
          queryKey: QUERY_KEYS.workspaceMembers(workspaceId),
        });
      }
    },
  });
}

export function useUpdateWorkspaceMemberRoleMutation(workspaceId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      memberId,
      payload,
    }: {
      memberId: string;
      payload: UpdateWorkspaceMemberRoleInput;
    }) => updateWorkspaceMemberRoleApi(workspaceId!, memberId, payload),
    onSuccess: () => {
      if (workspaceId) {
        void qc.invalidateQueries({
          queryKey: QUERY_KEYS.workspaceMembers(workspaceId),
        });
      }
    },
  });
}

export function useRemoveWorkspaceMemberMutation(workspaceId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (memberId: string) => removeWorkspaceMemberApi(workspaceId!, memberId),
    onSuccess: () => {
      if (workspaceId) {
        void qc.invalidateQueries({
          queryKey: QUERY_KEYS.workspaceMembers(workspaceId),
        });
      }
    },
  });
}

export function useWorkspaceInvitesQuery(workspaceId: string | undefined) {
  return useQuery({
    queryKey: QUERY_KEYS.workspaceInvites(workspaceId ?? ''),
    queryFn: () => listWorkspaceInvitesApi(workspaceId!),
    enabled: Boolean(workspaceId),
  });
}

export function useCreateWorkspaceInviteMutation(workspaceId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateWorkspaceInviteInput) =>
      createWorkspaceInviteApi(workspaceId!, payload),
    onSuccess: async () => {
      if (workspaceId) {
        await qc.invalidateQueries({
          queryKey: QUERY_KEYS.workspaceInvites(workspaceId),
        });
      }
    },
  });
}

export function useRevokeWorkspaceInviteMutation(workspaceId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (inviteId: string) => revokeWorkspaceInviteApi(workspaceId!, inviteId),
    onSuccess: async () => {
      if (workspaceId) {
        await qc.invalidateQueries({
          queryKey: QUERY_KEYS.workspaceInvites(workspaceId),
        });
      }
    },
  });
}

export function useWorkspaceInvitePreviewQuery(token: string | undefined) {
  return useQuery({
    queryKey: QUERY_KEYS.workspaceInvitePreview(token ?? ''),
    queryFn: () => previewWorkspaceInviteApi(token!),
    enabled: Boolean(token),
    retry: false,
  });
}

export function useAcceptWorkspaceInviteMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (token: string) => acceptWorkspaceInviteApi(token),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: QUERY_KEYS.workspaces }),
        qc.invalidateQueries({ queryKey: QUERY_KEYS.authMe }),
      ]);
    },
  });
}
