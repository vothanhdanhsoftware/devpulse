import { z } from 'zod';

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

export const updateWorkspaceSchema = z.object({
  name: z.string().trim().min(2, 'Tên workspace tối thiểu 2 ký tự').max(80),
});

export const assignableWorkspaceRoleSchema = z.enum(['ADMIN', 'MEMBER', 'VIEWER']);

export const addWorkspaceMemberSchema = z.object({
  email: z.string().trim().toLowerCase().email('Email thành viên không hợp lệ'),
  role: assignableWorkspaceRoleSchema.default('MEMBER'),
});

export const updateWorkspaceMemberRoleSchema = z.object({
  role: assignableWorkspaceRoleSchema,
});

export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>;
export type UpdateWorkspaceInput = z.infer<typeof updateWorkspaceSchema>;
export type AddWorkspaceMemberInput = z.infer<typeof addWorkspaceMemberSchema>;
export type UpdateWorkspaceMemberRoleInput = z.infer<
  typeof updateWorkspaceMemberRoleSchema
>;
