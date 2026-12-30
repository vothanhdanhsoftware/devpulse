import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().email('Email không hợp lệ'),
  password: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự').max(128),
  fullName: z.string().trim().min(2, 'Họ tên tối thiểu 2 ký tự').max(100),
  workspaceName: z
    .string()
    .trim()
    .min(2, 'Tên workspace tối thiểu 2 ký tự')
    .max(80)
    .optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Email không hợp lệ'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
});

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2, 'Họ tên tối thiểu 2 ký tự').max(100),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8, 'Mật khẩu mới tối thiểu 8 ký tự').max(128),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Email không hợp lệ'),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(10, 'Liên kết đặt lại mật khẩu không hợp lệ'),
  newPassword: z.string().min(8, 'Mật khẩu mới tối thiểu 8 ký tự').max(128),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
