import type {
  ApiSuccessResponse,
  EnvironmentItem,
  ProjectDetail,
  ProjectSummary,
} from '@devpulse/shared-types';
import type {
  CreateEnvironmentInput,
  CreateProjectInput,
  UpdateProjectInput,
} from '@devpulse/shared-validation';
import { apiClient } from './api-client';

export async function listProjectsApi(): Promise<ProjectSummary[]> {
  const res = await apiClient.get<ApiSuccessResponse<ProjectSummary[]>>('/projects');
  return res.data.data;
}

export async function getProjectDetailApi(projectId: string): Promise<ProjectDetail> {
  const res = await apiClient.get<ApiSuccessResponse<ProjectDetail>>(
    `/projects/${projectId}`,
  );
  return res.data.data;
}

export async function createProjectApi(
  payload: CreateProjectInput,
): Promise<ProjectDetail> {
  const res = await apiClient.post<ApiSuccessResponse<ProjectDetail>>(
    '/projects',
    payload,
  );
  return res.data.data;
}

export async function updateProjectApi(
  projectId: string,
  payload: UpdateProjectInput,
): Promise<ProjectDetail> {
  const res = await apiClient.patch<ApiSuccessResponse<ProjectDetail>>(
    `/projects/${projectId}`,
    payload,
  );
  return res.data.data;
}

export async function deleteProjectApi(projectId: string): Promise<void> {
  await apiClient.delete(`/projects/${projectId}`);
}

export async function createEnvironmentApi(
  projectId: string,
  payload: CreateEnvironmentInput,
): Promise<EnvironmentItem> {
  const res = await apiClient.post<ApiSuccessResponse<EnvironmentItem>>(
    `/projects/${projectId}/environments`,
    payload,
  );
  return res.data.data;
}
