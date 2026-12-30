import type { AlertSuccessTypes } from '../code-type.types';

export const alertSuccessTypes = function (_id?: string): AlertSuccessTypes {
  return {
    CHANNEL_CREATED: {
      successCode: 'CHANNEL_CREATED',
      message: {
        vi: 'Tạo kênh thông báo thành công',
        en: 'Notification channel created successfully',
      },
    },
    CHANNEL_DELETED: {
      successCode: 'CHANNEL_DELETED',
      message: {
        vi: 'Đã xóa kênh thông báo',
        en: 'Notification channel deleted successfully',
      },
    },
    CHANNEL_TEST_SENT: {
      successCode: 'CHANNEL_TEST_SENT',
      message: {
        vi: 'Đã gửi thông báo kiểm tra thành công',
        en: 'Test notification sent successfully',
      },
    },
    ALERT_RULE_CREATED: {
      successCode: 'ALERT_RULE_CREATED',
      message: {
        vi: 'Tạo quy tắc cảnh báo thành công',
        en: 'Alert rule created successfully',
      },
    },
    ALERT_RULE_UPDATED: {
      successCode: 'ALERT_RULE_UPDATED',
      message: {
        vi: 'Cập nhật quy tắc cảnh báo thành công',
        en: 'Alert rule updated successfully',
      },
    },
    ALERT_RULE_DELETED: {
      successCode: 'ALERT_RULE_DELETED',
      message: {
        vi: 'Đã xóa quy tắc cảnh báo',
        en: 'Alert rule deleted successfully',
      },
    },
    ALERT_RULE_PAUSED: {
      successCode: 'ALERT_RULE_PAUSED',
      message: {
        vi: 'Đã tạm dừng quy tắc cảnh báo',
        en: 'Alert rule paused successfully',
      },
    },
    ALERT_RULE_RESUMED: {
      successCode: 'ALERT_RULE_RESUMED',
      message: {
        vi: 'Đã kích hoạt lại quy tắc cảnh báo',
        en: 'Alert rule resumed successfully',
      },
    },
  };
};
