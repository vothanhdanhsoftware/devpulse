import type { TelemetryErrorTypes } from '../code-type.types';

export const telemetryErrorTypes = function (_id?: string): TelemetryErrorTypes {
  return {
    ERROR_GROUP_NOT_FOUND: {
      errorCode: 'ERROR_GROUP_NOT_FOUND',
      message: {
        vi: 'Không tìm thấy nhóm lỗi trong Workspace này',
        en: 'Error group not found in this workspace',
      },
    },
  };
};
