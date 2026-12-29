import type { ProjectErrorTypes } from '../code-type.types';

export const projectErrorTypes = function (_id?: string): ProjectErrorTypes {
  return {
    PROJECT_NOT_FOUND: {
      errorCode: 'PROJECT_NOT_FOUND',
      message: {
        vi: 'Không tìm thấy Project trong Workspace này',
        en: 'Project not found in this workspace',
      },
    },
    PROJECT_SLUG_TAKEN: {
      errorCode: 'PROJECT_SLUG_TAKEN',
      message: {
        vi: 'Tên Project này đã tồn tại trong Workspace',
        en: 'A project with this name already exists in this workspace',
      },
    },
    ENVIRONMENT_NOT_FOUND: {
      errorCode: 'ENVIRONMENT_NOT_FOUND',
      message: {
        vi: 'Không tìm thấy Environment trong Project này',
        en: 'Environment not found in this project',
      },
    },
    ENVIRONMENT_SLUG_TAKEN: {
      errorCode: 'ENVIRONMENT_SLUG_TAKEN',
      message: {
        vi: 'Môi trường này đã tồn tại trong Project',
        en: 'This environment already exists in the project',
      },
    },
  };
};
