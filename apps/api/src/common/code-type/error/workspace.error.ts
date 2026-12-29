import type { WorkspaceErrorTypes } from '../code-type.types';

export const workspaceErrorTypes = function (_id?: string): WorkspaceErrorTypes {
  return {
    WORKSPACE_ID_REQUIRED: {
      errorCode: 'WORKSPACE_ID_REQUIRED',
      message: {
        vi: 'Thiếu thông tin workspaceId',
        en: 'Workspace ID is required',
      },
    },
    WORKSPACE_NOT_FOUND: {
      errorCode: 'WORKSPACE_NOT_FOUND',
      message: {
        vi: 'Không tìm thấy Workspace',
        en: 'Workspace not found',
      },
    },
    WORKSPACE_ACCESS_DENIED: {
      errorCode: 'WORKSPACE_ACCESS_DENIED',
      message: {
        vi: 'Bạn không có quyền truy cập Workspace này',
        en: 'You do not have access to this workspace',
      },
    },
    WORKSPACE_NO_PERMISSION: {
      errorCode: 'WORKSPACE_NO_PERMISSION',
      message: {
        vi: 'Bạn không đủ quyền thực hiện thao tác này trong Workspace',
        en: 'Insufficient role permissions in this workspace',
      },
    },
    WORKSPACE_SLUG_TAKEN: {
      errorCode: 'WORKSPACE_SLUG_TAKEN',
      message: {
        vi: 'Slug workspace này đã được sử dụng',
        en: 'This workspace slug is already taken',
      },
    },
    WORKSPACE_MEMBER_USER_NOT_FOUND: {
      errorCode: 'WORKSPACE_MEMBER_USER_NOT_FOUND',
      message: {
        vi: 'Không tìm thấy tài khoản DevPulse với email này (người dùng cần đăng ký trước)',
        en: 'No active DevPulse account found with this email (user must register first)',
      },
    },
    WORKSPACE_MEMBER_ALREADY_EXISTS: {
      errorCode: 'WORKSPACE_MEMBER_ALREADY_EXISTS',
      message: {
        vi: 'Người dùng này đã là thành viên của Workspace',
        en: 'This user is already a member of the workspace',
      },
    },
    WORKSPACE_MEMBER_NOT_FOUND: {
      errorCode: 'WORKSPACE_MEMBER_NOT_FOUND',
      message: {
        vi: 'Không tìm thấy thành viên trong Workspace này',
        en: 'Member not found in this workspace',
      },
    },
    WORKSPACE_CANNOT_MODIFY_OWNER: {
      errorCode: 'WORKSPACE_CANNOT_MODIFY_OWNER',
      message: {
        vi: 'Không thể thay đổi quyền hoặc xóa chủ sở hữu (OWNER) của Workspace',
        en: 'Cannot modify or remove the workspace OWNER',
      },
    },
    WORKSPACE_ONLY_OWNER_MANAGES_ADMIN: {
      errorCode: 'WORKSPACE_ONLY_OWNER_MANAGES_ADMIN',
      message: {
        vi: 'Chỉ chủ sở hữu (OWNER) mới có quyền cấp, chỉnh sửa hoặc xóa một ADMIN',
        en: 'Only the workspace OWNER can assign, modify, or remove an ADMIN',
      },
    },
    WORKSPACE_INVITE_NOT_FOUND: {
      errorCode: 'WORKSPACE_INVITE_NOT_FOUND',
      message: {
        vi: 'Không tìm thấy link mời trong Workspace này',
        en: 'Invite link not found in this workspace',
      },
    },
    WORKSPACE_INVITE_INVALID: {
      errorCode: 'WORKSPACE_INVITE_INVALID',
      message: {
        vi: 'Link mời không hợp lệ, đã hết hạn, bị thu hồi hoặc đã hết lượt sử dụng',
        en: 'Invite link is invalid, expired, revoked, or has reached its usage limit',
      },
    },
  };
};
