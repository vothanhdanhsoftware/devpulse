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
  };
};
