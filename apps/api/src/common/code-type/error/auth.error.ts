import type { AuthErrorTypes } from '../code-type.types';

export const authErrorTypes = function (_id?: string): AuthErrorTypes {
  return {
    AUTH_EMAIL_ALREADY_EXISTS: {
      errorCode: 'AUTH_EMAIL_ALREADY_EXISTS',
      message: {
        vi: 'Email này đã được đăng ký',
        en: 'This email is already registered',
      },
    },
    AUTH_LOGIN_FAILED: {
      errorCode: 'AUTH_LOGIN_FAILED',
      message: {
        vi: 'Đăng nhập thất bại',
        en: 'Login failed',
      },
    },
    AUTH_INCORRECT: {
      errorCode: 'AUTH_INCORRECT',
      message: {
        vi: 'Email hoặc mật khẩu không chính xác',
        en: 'Email or password does not match',
      },
    },
    AUTH_MISSING_TOKEN: {
      errorCode: 'AUTH_MISSING_TOKEN',
      message: {
        vi: 'Thiếu hoặc sai định dạng Access Token',
        en: 'Missing or malformed access token',
      },
    },
    AUTH_TOKEN_ERROR: {
      errorCode: 'AUTH_TOKEN_ERROR',
      message: {
        vi: 'Access Token không hợp lệ hoặc đã hết hạn',
        en: 'Access token is invalid or expired',
      },
    },
    AUTH_REFRESH_TOKEN_MISSING: {
      errorCode: 'AUTH_REFRESH_TOKEN_MISSING',
      message: {
        vi: 'Không tìm thấy phiên đăng nhập',
        en: 'Refresh session not found',
      },
    },
    AUTH_REFRESH_TOKEN_EXPIRED: {
      errorCode: 'AUTH_REFRESH_TOKEN_EXPIRED',
      message: {
        vi: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại',
        en: 'Session has expired, please sign in again',
      },
    },
    AUTH_USER_INACTIVE: {
      errorCode: 'AUTH_USER_INACTIVE',
      message: {
        vi: 'Tài khoản đã bị vô hiệu hóa',
        en: 'User account has been deactivated',
      },
    },
    AUTH_USER_NOT_FOUND: {
      errorCode: 'AUTH_USER_NOT_FOUND',
      message: {
        vi: 'Tài khoản không tồn tại hoặc không hợp lệ',
        en: 'User account not found or invalid',
      },
    },
    AUTH_GITHUB_NOT_CONFIGURED: {
      errorCode: 'AUTH_GITHUB_NOT_CONFIGURED',
      message: {
        vi: 'Đăng nhập bằng GitHub chưa được cấu hình trên máy chủ',
        en: 'GitHub OAuth is not configured on this server',
      },
    },
    AUTH_GITHUB_INVALID_STATE: {
      errorCode: 'AUTH_GITHUB_INVALID_STATE',
      message: {
        vi: 'Phiên xác thực GitHub không hợp lệ hoặc đã hết hạn',
        en: 'GitHub OAuth state is invalid or expired',
      },
    },
    AUTH_GITHUB_EXCHANGE_FAILED: {
      errorCode: 'AUTH_GITHUB_EXCHANGE_FAILED',
      message: {
        vi: 'Không thể xác thực tài khoản với GitHub, vui lòng thử lại',
        en: 'Failed to authenticate with GitHub, please try again',
      },
    },
    AUTH_GITHUB_EMAIL_REQUIRED: {
      errorCode: 'AUTH_GITHUB_EMAIL_REQUIRED',
      message: {
        vi: 'Tài khoản GitHub cần có ít nhất một địa chỉ email đã xác minh',
        en: 'Your GitHub account must have a verified email address',
      },
    },
    AUTH_CURRENT_PASSWORD_INCORRECT: {
      errorCode: 'AUTH_CURRENT_PASSWORD_INCORRECT',
      message: {
        vi: 'Mật khẩu hiện tại không chính xác',
        en: 'Current password is incorrect',
      },
    },
    AUTH_RESET_TOKEN_INVALID: {
      errorCode: 'AUTH_RESET_TOKEN_INVALID',
      message: {
        vi: 'Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn',
        en: 'Password reset link is invalid or has expired',
      },
    },
  };
};
