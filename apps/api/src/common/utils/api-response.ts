import type { ApiSuccessResponse } from '@devpulse/shared-types';

export function ok<T>(data: T): ApiSuccessResponse<T> {
  return {
    success: true,
    data,
    timestamp: new Date().toISOString(),
  };
}
