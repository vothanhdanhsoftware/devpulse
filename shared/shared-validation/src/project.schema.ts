import { z } from 'zod';

export const environmentTypeSchema = z.enum(['DEVELOPMENT', 'STAGING', 'PRODUCTION']);

export const createProjectSchema = z.object({
  name: z.string().trim().min(2, 'Tên project tối thiểu 2 ký tự').max(80),
  description: z.string().trim().max(300).optional(),
});

export const updateProjectSchema = z.object({
  name: z.string().trim().min(2, 'Tên project tối thiểu 2 ký tự').max(80),
  description: z.string().trim().max(300).optional(),
});

export const createEnvironmentSchema = z.object({
  name: z.string().trim().min(2, 'Tên môi trường tối thiểu 2 ký tự').max(50),
  type: environmentTypeSchema,
});

export const createApiKeySchema = z.object({
  name: z.string().trim().min(2, 'Tên API Key tối thiểu 2 ký tự').max(80),
  environmentId: z.string().uuid('environmentId không hợp lệ'),
  expiresAt: z.string().datetime().optional(),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type CreateEnvironmentInput = z.infer<typeof createEnvironmentSchema>;
export type CreateApiKeyInput = z.infer<typeof createApiKeySchema>;
