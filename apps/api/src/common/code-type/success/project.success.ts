import type { ProjectSuccessTypes } from '../code-type.types';

export const projectSuccessTypes = function (_id?: string): ProjectSuccessTypes {
  return {
    PROJECT_CREATED: {
      successCode: 'PROJECT_CREATED',
      message: {
        vi: 'Tạo Project thành công (đã khởi tạo 3 môi trường mặc định)',
        en: 'Project created successfully with 3 default environments',
      },
    },
    PROJECT_UPDATED: {
      successCode: 'PROJECT_UPDATED',
      message: {
        vi: 'Cập nhật Project thành công',
        en: 'Project updated successfully',
      },
    },
    PROJECT_DELETED: {
      successCode: 'PROJECT_DELETED',
      message: {
        vi: 'Xóa Project thành công',
        en: 'Project deleted successfully',
      },
    },
    ENVIRONMENT_CREATED: {
      successCode: 'ENVIRONMENT_CREATED',
      message: {
        vi: 'Tạo Environment thành công',
        en: 'Environment created successfully',
      },
    },
  };
};
