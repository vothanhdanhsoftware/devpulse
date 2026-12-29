import type { ApiKeyErrorTypes } from '../code-type.types';

export const apiKeyErrorTypes = function (_id?: string): ApiKeyErrorTypes {
  return {
    API_KEY_NOT_FOUND: {
      errorCode: 'API_KEY_NOT_FOUND',
      message: {
        vi: 'Không tìm thấy API Key trong Workspace này',
        en: 'API Key not found in this workspace',
      },
    },
    API_KEY_MISSING: {
      errorCode: 'API_KEY_MISSING',
      message: {
        vi: 'Thiếu header x-devpulse-api-key',
        en: 'Missing x-devpulse-api-key header',
      },
    },
    API_KEY_INVALID: {
      errorCode: 'API_KEY_INVALID',
      message: {
        vi: 'API Key không hợp lệ',
        en: 'Invalid API Key',
      },
    },
    API_KEY_REVOKED: {
      errorCode: 'API_KEY_REVOKED',
      message: {
        vi: 'API Key đã bị thu hồi',
        en: 'API Key has been revoked',
      },
    },
    API_KEY_EXPIRED: {
      errorCode: 'API_KEY_EXPIRED',
      message: {
        vi: 'API Key đã hết hạn',
        en: 'API Key has expired',
      },
    },
    API_KEY_ALREADY_REVOKED: {
      errorCode: 'API_KEY_ALREADY_REVOKED',
      message: {
        vi: 'API Key này đã được thu hồi trước đó',
        en: 'This API Key has already been revoked',
      },
    },
  };
};
