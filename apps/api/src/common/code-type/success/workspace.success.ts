import type { WorkspaceSuccessTypes } from '../code-type.types';

export const workspaceSuccessTypes = function (_id?: string): WorkspaceSuccessTypes {
  return {
    WORKSPACE_CREATED: {
      successCode: 'WORKSPACE_CREATED',
      message: {
        vi: 'Tạo Workspace thành công',
        en: 'Workspace created successfully',
      },
    },
    WORKSPACE_UPDATED: {
      successCode: 'WORKSPACE_UPDATED',
      message: {
        vi: 'Cập nhật Workspace thành công',
        en: 'Workspace updated successfully',
      },
    },
    WORKSPACE_MEMBER_ADDED: {
      successCode: 'WORKSPACE_MEMBER_ADDED',
      message: {
        vi: 'Thêm thành viên vào Workspace thành công',
        en: 'Member added to workspace successfully',
      },
    },
    WORKSPACE_MEMBER_ROLE_UPDATED: {
      successCode: 'WORKSPACE_MEMBER_ROLE_UPDATED',
      message: {
        vi: 'Cập nhật quyền thành viên thành công',
        en: 'Member role updated successfully',
      },
    },
    WORKSPACE_MEMBER_REMOVED: {
      successCode: 'WORKSPACE_MEMBER_REMOVED',
      message: {
        vi: 'Xóa thành viên khỏi Workspace thành công',
        en: 'Member removed from workspace successfully',
      },
    },
  };
};
