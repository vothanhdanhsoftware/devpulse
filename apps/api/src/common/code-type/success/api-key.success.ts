import type { ApiKeySuccessTypes } from '../code-type.types';

export const apiKeySuccessTypes = function (_id?: string): ApiKeySuccessTypes {
  return {
    API_KEY_CREATED: {
      successCode: 'API_KEY_CREATED',
      message: {
        vi: 'Tạo API Key thành công. Hãy lưu lại ngay vì key chỉ hiển thị một lần!',
        en: 'API Key created. Save it now because it will only be shown once!',
      },
    },
    API_KEY_REVOKED: {
      successCode: 'API_KEY_REVOKED',
      message: {
        vi: 'Đã thu hồi API Key thành công',
        en: 'API Key revoked successfully',
      },
    },
  };
};
