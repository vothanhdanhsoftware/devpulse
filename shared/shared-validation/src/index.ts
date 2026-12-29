import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().trim().email('Email không hợp lệ'),
  password: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự').max(128),
  fullName: z.string().trim().min(2, 'Họ tên tối thiểu 2 ký tự').max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Email không hợp lệ'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
});

export const createWorkspaceSchema = z.object({
  name: z.string().trim().min(2, 'Tên workspace tối thiểu 2 ký tự').max(80),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, 'Slug chỉ gồm chữ thường, số và dấu gạch ngang')
    .min(2)
    .max(60)
    .optional(),
});

export const createProjectSchema = z.object({
  name: z.string().trim().min(2, 'Tên project tối thiểu 2 ký tự').max(80),
  description: z.string().trim().max(300).optional(),
});

export const createEnvironmentSchema = z.object({
  name: z.string().trim().min(2).max(50),
  type: z.enum(['DEVELOPMENT', 'STAGING', 'PRODUCTION']),
});

export const createApiKeySchema = z.object({
  name: z.string().trim().min(2, 'Tên API Key tối thiểu 2 ký tự').max(80),
  environmentId: z.string().uuid('environmentId không hợp lệ'),
  expiresAt: z.string().datetime().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>;
export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type CreateEnvironmentInput = z.infer<typeof createEnvironmentSchema>;
export type CreateApiKeyInput = z.infer<typeof createApiKeySchema>;
