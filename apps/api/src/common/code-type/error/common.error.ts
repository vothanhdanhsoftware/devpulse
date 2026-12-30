import type { CommonErrorTypes } from '../code-type.types';

export const commonErrorTypes = function (_id?: string): CommonErrorTypes {
  return {
    VALIDATION_ERROR: {
      errorCode: 'VALIDATION_ERROR',
      message: {
        vi: 'Dữ liệu đầu vào không hợp lệ',
        en: 'Invalid input data',
      },
    },
    UNAUTHORIZED: {
      errorCode: 'UNAUTHORIZED',
      message: {
        vi: 'Chưa xác thực người dùng',
        en: 'Authentication required',
      },
    },
    FORBIDDEN: {
      errorCode: 'FORBIDDEN',
      message: {
        vi: 'Bạn không có quyền thực hiện thao tác này',
        en: 'You do not have permission to perform this action',
      },
    },
    NOT_FOUND: {
      errorCode: 'NOT_FOUND',
      message: {
        vi: 'Không tìm thấy tài nguyên yêu cầu',
        en: 'Requested resource not found',
      },
    },
    CONFLICT: {
      errorCode: 'CONFLICT',
      message: {
        vi: 'Dữ liệu bị trùng lặp',
        en: 'Resource conflict',
      },
    },
    TOO_MANY_REQUESTS: {
      errorCode: 'TOO_MANY_REQUESTS',
      message: {
        vi: 'Bạn gửi yêu cầu quá nhanh, vui lòng thử lại sau ít phút',
        en: 'Too many requests, please try again shortly',
      },
    },
    INTERNAL_SERVER_ERROR: {
      errorCode: 'INTERNAL_SERVER_ERROR',
      message: {
        vi: 'Lỗi hệ thống nội bộ',
        en: 'Internal server error',
      },
    },
  };
};
