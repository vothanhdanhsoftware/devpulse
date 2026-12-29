import { z } from 'zod';
import { ALERT_DEFAULTS, NOTIFICATION_CHANNEL_TYPES } from '@devpulse/shared-constants';

export const notificationChannelTypeSchema = z.enum(NOTIFICATION_CHANNEL_TYPES);

const webhookUrlSchema = z
  .string()
  .trim()
  .url('Webhook URL không hợp lệ')
  .refine(
    (val) => val.startsWith('http://') || val.startsWith('https://'),
    'Webhook URL phải bắt đầu bằng http:// hoặc https://',
  );

export const createTelegramChannelSchema = z.object({
  name: z.string().trim().min(2, 'Tên kênh tối thiểu 2 ký tự').max(80),
  type: z.literal('TELEGRAM'),
  botToken: z.string().trim().min(10, 'Bot Token không hợp lệ').max(200),
  chatId: z.string().trim().min(1, 'Chat ID không được để trống').max(100),
});

export const createEmailChannelSchema = z.object({
  name: z.string().trim().min(2, 'Tên kênh tối thiểu 2 ký tự').max(80),
  type: z.literal('EMAIL'),
  recipients: z
    .array(z.string().trim().email('Email không hợp lệ'))
    .min(1, 'Cần ít nhất 1 email nhận cảnh báo')
    .max(ALERT_DEFAULTS.MAX_EMAIL_RECIPIENTS),
});

export const createWebhookChannelSchema = z.object({
  name: z.string().trim().min(2, 'Tên kênh tối thiểu 2 ký tự').max(80),
  type: z.literal('WEBHOOK'),
  url: webhookUrlSchema,
  secret: z.string().trim().max(200).optional(),
});

export const createNotificationChannelSchema = z.discriminatedUnion('type', [
  createTelegramChannelSchema,
  createEmailChannelSchema,
  createWebhookChannelSchema,
]);

export const notificationChannelFormSchema = z.object({
  name: z.string().trim().min(2, 'Tên kênh tối thiểu 2 ký tự').max(80),
  type: notificationChannelTypeSchema,
  botToken: z.string().optional(),
  chatId: z.string().optional(),
  recipientsText: z.string().optional(),
  url: z.string().optional(),
  secret: z.string().optional(),
});

export const createAlertRuleSchema = z.object({
  name: z.string().trim().min(2, 'Tên quy tắc tối thiểu 2 ký tự').max(100),
  projectId: z.string().uuid('projectId không hợp lệ').nullable().optional(),
  channelId: z.string().uuid('channelId không hợp lệ'),
  notifyOnDown: z.boolean(),
  notifyOnRecovered: z.boolean(),
  cooldownMinutes: z
    .number()
    .int()
    .min(ALERT_DEFAULTS.MIN_COOLDOWN_MINUTES)
    .max(ALERT_DEFAULTS.MAX_COOLDOWN_MINUTES),
});

export const updateAlertRuleSchema = z.object({
  name: z.string().trim().min(2, 'Tên quy tắc tối thiểu 2 ký tự').max(100).optional(),
  projectId: z.string().uuid('projectId không hợp lệ').nullable().optional(),
  channelId: z.string().uuid('channelId không hợp lệ').optional(),
  notifyOnDown: z.boolean().optional(),
  notifyOnRecovered: z.boolean().optional(),
  cooldownMinutes: z
    .number()
    .int()
    .min(ALERT_DEFAULTS.MIN_COOLDOWN_MINUTES)
    .max(ALERT_DEFAULTS.MAX_COOLDOWN_MINUTES)
    .optional(),
  isActive: z.boolean().optional(),
});

export const toggleAlertRuleSchema = z.object({
  isActive: z.boolean(),
});

export type CreateNotificationChannelInput = z.infer<
  typeof createNotificationChannelSchema
>;
export type NotificationChannelFormInput = z.infer<typeof notificationChannelFormSchema>;
export type CreateAlertRuleInput = z.infer<typeof createAlertRuleSchema>;
export type UpdateAlertRuleInput = z.infer<typeof updateAlertRuleSchema>;
export type ToggleAlertRuleInput = z.infer<typeof toggleAlertRuleSchema>;
