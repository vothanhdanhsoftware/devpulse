import type { ApiSuccessResponse, SuccessType } from '@devpulse/shared-types';

export function ok<T>(data: T, successType?: SuccessType): ApiSuccessResponse<T> {
  return {
    success: true,
    ...(successType
      ? {
          successCode: successType.successCode,
          message: successType.message,
        }
      : {}),
    data,
    timestamp: new Date().toISOString(),
  };
}
