import type { MonitorErrorTypes } from '../code-type.types';

export const monitorErrorTypes = function (_id?: string): MonitorErrorTypes {
  return {
    MONITOR_NOT_FOUND: {
      errorCode: 'MONITOR_NOT_FOUND',
      message: {
        vi: 'Không tìm thấy Monitor trong Workspace này',
        en: 'Monitor not found in this workspace',
      },
    },
    MONITOR_ENVIRONMENT_NOT_FOUND: {
      errorCode: 'MONITOR_ENVIRONMENT_NOT_FOUND',
      message: {
        vi: 'Không tìm thấy Environment hợp lệ trong Workspace này',
        en: 'Valid environment not found in this workspace',
      },
    },
  };
};
