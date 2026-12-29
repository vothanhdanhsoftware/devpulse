import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  AddWorkspaceMemberInput,
  CreateWorkspaceInput,
  UpdateWorkspaceInput,
  UpdateWorkspaceMemberRoleInput,
} from '@devpulse/shared-validation';
import {
  addWorkspaceMemberApi,
  createWorkspaceApi,
  listWorkspaceMembersApi,
  removeWorkspaceMemberApi,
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
