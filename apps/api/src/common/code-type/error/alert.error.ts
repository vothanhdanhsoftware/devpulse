import type { AlertErrorTypes } from '../code-type.types';

export const alertErrorTypes = function (_id?: string): AlertErrorTypes {
  return {
    CHANNEL_NOT_FOUND: {
      errorCode: 'CHANNEL_NOT_FOUND',
      message: {
        vi: 'Không tìm thấy kênh thông báo trong Workspace này',
        en: 'Notification channel not found in this workspace',
      },
    },
    ALERT_RULE_NOT_FOUND: {
      errorCode: 'ALERT_RULE_NOT_FOUND',
      message: {
        vi: 'Không tìm thấy quy tắc cảnh báo trong Workspace này',
        en: 'Alert rule not found in this workspace',
      },
    },
    CHANNEL_TEST_FAILED: {
      errorCode: 'CHANNEL_TEST_FAILED',
      message: {
        vi: 'Gửi tin nhắn kiểm tra thất bại — hãy kiểm tra lại cấu hình kênh',
        en: 'Failed to send test notification — please check your channel configuration',
      },
    },
  };
};
