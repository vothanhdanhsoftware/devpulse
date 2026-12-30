import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CreateEnvironmentInput,
  CreateProjectInput,
  UpdateProjectInput,
} from '@devpulse/shared-validation';
import {
  createEnvironmentApi,
  createProjectApi,
  deleteProjectApi,
  getProjectDetailApi,
  listProjectsApi,
  updateProjectApi,
} from '../apis';
import { QUERY_KEYS } from '../configs';

export function useProjectsQuery(workspaceId: string | undefined) {
  return useQuery({
    queryKey: QUERY_KEYS.projects(workspaceId ?? ''),
    queryFn: listProjectsApi,
    enabled: Boolean(workspaceId),
  });
}

export function useProjectDetailQuery(
  workspaceId: string | undefined,
  projectId: string | undefined,
) {
  return useQuery({
    queryKey: QUERY_KEYS.projectDetail(workspaceId ?? '', projectId ?? ''),
    queryFn: () => getProjectDetailApi(projectId!),
    enabled: Boolean(workspaceId && projectId),
  });
}

export function useCreateProjectMutation(workspaceId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateProjectInput) => createProjectApi(payload),
    onSuccess: async () => {
      if (workspaceId) {
        await qc.invalidateQueries({ queryKey: QUERY_KEYS.projects(workspaceId) });
      }
    },
  });
}

export function useUpdateProjectMutation(workspaceId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      projectId,
      payload,
    }: {
      projectId: string;
      payload: UpdateProjectInput;
    }) => updateProjectApi(projectId, payload),
    onSuccess: async (_, variables) => {
      if (workspaceId) {
        await Promise.all([
          qc.invalidateQueries({ queryKey: QUERY_KEYS.projects(workspaceId) }),
          qc.invalidateQueries({
            queryKey: QUERY_KEYS.projectDetail(workspaceId, variables.projectId),
          }),
        ]);
      }
    },
  });
}

export function useDeleteProjectMutation(workspaceId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (projectId: string) => deleteProjectApi(projectId),
    onSuccess: async () => {
      if (workspaceId) {
        await Promise.all([
          qc.invalidateQueries({ queryKey: QUERY_KEYS.projects(workspaceId) }),
          qc.invalidateQueries({ queryKey: QUERY_KEYS.apiKeysRoot(workspaceId) }),
          qc.invalidateQueries({ queryKey: QUERY_KEYS.monitors(workspaceId) }),
          qc.invalidateQueries({ queryKey: QUERY_KEYS.incidents(workspaceId) }),
          qc.invalidateQueries({ queryKey: QUERY_KEYS.alertRules(workspaceId) }),
          qc.invalidateQueries({ queryKey: QUERY_KEYS.dashboardOverview(workspaceId) }),
        ]);
      }
    },
  });
}

export function useCreateEnvironmentMutation(workspaceId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      projectId,
      payload,
    }: {
      projectId: string;
      payload: CreateEnvironmentInput;
    }) => createEnvironmentApi(projectId, payload),
    onSuccess: async (_, variables) => {
      if (workspaceId) {
        await Promise.all([
          qc.invalidateQueries({ queryKey: QUERY_KEYS.projects(workspaceId) }),
          qc.invalidateQueries({
            queryKey: QUERY_KEYS.projectDetail(workspaceId, variables.projectId),
          }),
        ]);
      }
    },
  });
}
