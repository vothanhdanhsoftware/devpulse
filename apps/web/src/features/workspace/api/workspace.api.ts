import type {
  ApiSuccessResponse,
  WorkspaceDetail,
  WorkspaceMemberItem,
} from '@devpulse/shared-types';
import type {
  AddWorkspaceMemberInput,
  CreateWorkspaceInput,
  UpdateWorkspaceInput,
  UpdateWorkspaceMemberRoleInput,
} from '@devpulse/shared-validation';
import { apiClient } from '../../../lib/api-client';

export async function listWorkspacesApi(): Promise<WorkspaceDetail[]> {
  const res = await apiClient.get<ApiSuccessResponse<WorkspaceDetail[]>>(
    '/workspaces',
  );
  return res.data.data;
}

export async function createWorkspaceApi(
  payload: CreateWorkspaceInput,
): Promise<WorkspaceDetail> {
  const res = await apiClient.post<ApiSuccessResponse<WorkspaceDetail>>(
    '/workspaces',
    payload,
  );
  return res.data.data;
}

export async function getWorkspaceDetailApi(
  workspaceId: string,
): Promise<WorkspaceDetail> {
  const res = await apiClient.get<ApiSuccessResponse<WorkspaceDetail>>(
    `/workspaces/${workspaceId}`,
  );
  return res.data.data;
}

export async function updateWorkspaceApi(
  workspaceId: string,
  payload: UpdateWorkspaceInput,
): Promise<WorkspaceDetail> {
  const res = await apiClient.patch<ApiSuccessResponse<WorkspaceDetail>>(
    `/workspaces/${workspaceId}`,
    payload,
  );
  return res.data.data;
}

export async function listWorkspaceMembersApi(
  workspaceId: string,
): Promise<WorkspaceMemberItem[]> {
  const res = await apiClient.get<ApiSuccessResponse<WorkspaceMemberItem[]>>(
    `/workspaces/${workspaceId}/members`,
  );
  return res.data.data;
}

export async function addWorkspaceMemberApi(
  workspaceId: string,
  payload: AddWorkspaceMemberInput,
): Promise<WorkspaceMemberItem> {
  const res = await apiClient.post<ApiSuccessResponse<WorkspaceMemberItem>>(
    `/workspaces/${workspaceId}/members`,
    payload,
  );
  return res.data.data;
}

export async function updateWorkspaceMemberRoleApi(
  workspaceId: string,
  memberId: string,
  payload: UpdateWorkspaceMemberRoleInput,
): Promise<WorkspaceMemberItem> {
  const res = await apiClient.patch<ApiSuccessResponse<WorkspaceMemberItem>>(
    `/workspaces/${workspaceId}/members/${memberId}`,
    payload,
  );
  return res.data.data;
}

export async function removeWorkspaceMemberApi(
  workspaceId: string,
  memberId: string,
): Promise<void> {
  await apiClient.delete(`/workspaces/${workspaceId}/members/${memberId}`);
}
