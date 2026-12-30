import type { AuthSuccessTypes } from '../code-type.types';

export const authSuccessTypes = function (_id?: string): AuthSuccessTypes {
  return {
    AUTH_REGISTER_SUCCESS: {
      successCode: 'AUTH_REGISTER_SUCCESS',
      message: {
        vi: 'Đăng ký tài khoản và tạo Workspace thành công',
        en: 'Account registered and workspace created successfully',
      },
    },
    AUTH_LOGIN_SUCCESS: {
      successCode: 'AUTH_LOGIN_SUCCESS',
      message: {
        vi: 'Đăng nhập thành công',
        en: 'Signed in successfully',
      },
    },
    AUTH_REFRESH_SUCCESS: {
      successCode: 'AUTH_REFRESH_SUCCESS',
      message: {
        vi: 'Làm mới phiên đăng nhập thành công',
        en: 'Session refreshed successfully',
      },
    },
    AUTH_LOGOUT_SUCCESS: {
      successCode: 'AUTH_LOGOUT_SUCCESS',
      message: {
        vi: 'Đăng xuất thành công',
        en: 'Signed out successfully',
      },
    },
    AUTH_PROFILE_UPDATED: {
      successCode: 'AUTH_PROFILE_UPDATED',
      message: {
        vi: 'Cập nhật thông tin cá nhân thành công',
        en: 'Profile updated successfully',
      },
    },
    AUTH_PASSWORD_UPDATED: {
      successCode: 'AUTH_PASSWORD_UPDATED',
      message: {
        vi: 'Cập nhật mật khẩu thành công',
        en: 'Password updated successfully',
      },
    },
    AUTH_FORGOT_PASSWORD_SENT: {
      successCode: 'AUTH_FORGOT_PASSWORD_SENT',
      message: {
        vi: 'Nếu email tồn tại trong hệ thống, liên kết đặt lại mật khẩu đã được gửi',
        en: 'If the email is registered, a password reset link has been sent',
      },
    },
    AUTH_PASSWORD_RESET_SUCCESS: {
      successCode: 'AUTH_PASSWORD_RESET_SUCCESS',
      message: {
        vi: 'Đặt lại mật khẩu thành công, vui lòng đăng nhập lại',
        en: 'Password has been reset successfully, please sign in',
      },
    },
  };
};
