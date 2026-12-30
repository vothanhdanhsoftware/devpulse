import type {
  AcceptWorkspaceInviteResponse,
  ApiSuccessResponse,
  WorkspaceDetail,
  WorkspaceInviteItem,
  WorkspaceInvitePreview,
  WorkspaceMemberItem,
} from '@devpulse/shared-types';
import type {
  AddWorkspaceMemberInput,
  CreateWorkspaceInput,
  CreateWorkspaceInviteInput,
  UpdateWorkspaceInput,
  UpdateWorkspaceMemberRoleInput,
} from '@devpulse/shared-validation';
import { apiClient } from './api-client';

export async function listWorkspacesApi(): Promise<WorkspaceDetail[]> {
  const res = await apiClient.get<ApiSuccessResponse<WorkspaceDetail[]>>('/workspaces');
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

export async function listWorkspaceInvitesApi(
  workspaceId: string,
): Promise<WorkspaceInviteItem[]> {
  const res = await apiClient.get<ApiSuccessResponse<WorkspaceInviteItem[]>>(
    `/workspaces/${workspaceId}/invites`,
  );
  return res.data.data;
}

export async function createWorkspaceInviteApi(
  workspaceId: string,
  payload: CreateWorkspaceInviteInput,
): Promise<WorkspaceInviteItem> {
  const res = await apiClient.post<ApiSuccessResponse<WorkspaceInviteItem>>(
    `/workspaces/${workspaceId}/invites`,
    payload,
  );
  return res.data.data;
}

export async function revokeWorkspaceInviteApi(
  workspaceId: string,
  inviteId: string,
): Promise<WorkspaceInviteItem> {
  const res = await apiClient.delete<ApiSuccessResponse<WorkspaceInviteItem>>(
    `/workspaces/${workspaceId}/invites/${inviteId}`,
  );
  return res.data.data;
}

export async function previewWorkspaceInviteApi(
  token: string,
): Promise<WorkspaceInvitePreview> {
  const res = await apiClient.get<ApiSuccessResponse<WorkspaceInvitePreview>>(
    `/workspace-invites/${token}`,
  );
  return res.data.data;
}

export async function acceptWorkspaceInviteApi(
  token: string,
): Promise<AcceptWorkspaceInviteResponse> {
  const res = await apiClient.post<ApiSuccessResponse<AcceptWorkspaceInviteResponse>>(
    `/workspace-invites/${token}/accept`,
  );
  return res.data.data;
}
