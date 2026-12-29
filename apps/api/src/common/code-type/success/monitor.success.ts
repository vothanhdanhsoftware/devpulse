import type { MonitorSuccessTypes } from '../code-type.types';

export const monitorSuccessTypes = function (_id?: string): MonitorSuccessTypes {
  return {
    MONITOR_CREATED: {
      successCode: 'MONITOR_CREATED',
      message: {
        vi: 'Tạo Monitor thành công',
        en: 'Monitor created successfully',
      },
    },
    MONITOR_UPDATED: {
      successCode: 'MONITOR_UPDATED',
      message: {
        vi: 'Cập nhật Monitor thành công',
        en: 'Monitor updated successfully',
      },
    },
    MONITOR_DELETED: {
      successCode: 'MONITOR_DELETED',
      message: {
        vi: 'Xóa Monitor thành công',
        en: 'Monitor deleted successfully',
      },
    },
    MONITOR_PAUSED: {
      successCode: 'MONITOR_PAUSED',
      message: {
        vi: 'Đã tạm dừng Monitor',
        en: 'Monitor paused successfully',
      },
    },
    MONITOR_RESUMED: {
      successCode: 'MONITOR_RESUMED',
      message: {
        vi: 'Đã kích hoạt lại Monitor',
        en: 'Monitor resumed successfully',
      },
    },
  };
};
