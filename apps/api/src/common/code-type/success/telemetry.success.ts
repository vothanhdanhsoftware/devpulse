import type { TelemetrySuccessTypes } from '../code-type.types';

export const telemetrySuccessTypes = function (_id?: string): TelemetrySuccessTypes {
  return {
    TELEMETRY_ACCEPTED: {
      successCode: 'TELEMETRY_ACCEPTED',
      message: {
        vi: 'Đã tiếp nhận batch telemetry vào hàng đợi xử lý',
        en: 'Telemetry batch accepted for asynchronous processing',
      },
    },
    ERROR_GROUP_STATUS_UPDATED: {
      successCode: 'ERROR_GROUP_STATUS_UPDATED',
      message: {
        vi: 'Đã cập nhật trạng thái nhóm lỗi',
        en: 'Error group status updated successfully',
      },
    },
  };
};
