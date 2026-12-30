import { z } from 'zod';
import {
  INCIDENT_STATUS_VALUES,
  MONITOR_DEFAULTS,
  MONITOR_HTTP_METHODS,
  MONITOR_STATUS_VALUES,
} from '@devpulse/shared-constants';

export const httpMethodSchema = z.enum(MONITOR_HTTP_METHODS);

export const monitorStatusSchema = z.enum(MONITOR_STATUS_VALUES);

export const incidentStatusSchema = z.enum(INCIDENT_STATUS_VALUES);

export const monitorHeadersSchema = z
  .record(
    z.string().trim().min(1, 'Tên header không được để trống').max(100),
    z.string().max(1000),
  )
  .refine(
    (headers) => Object.keys(headers).length <= MONITOR_DEFAULTS.MAX_HEADERS_COUNT,
    `Tối đa ${MONITOR_DEFAULTS.MAX_HEADERS_COUNT} custom headers`,
  );

const httpUrlSchema = z
  .string()
  .trim()
  .url('URL không hợp lệ')
  .refine(
    (val) => val.startsWith('http://') || val.startsWith('https://'),
    'URL phải bắt đầu bằng http:// hoặc https://',
  );

export const createMonitorSchema = z.object({
  name: z.string().trim().min(2, 'Tên monitor tối thiểu 2 ký tự').max(100),
  environmentId: z.string().uuid('environmentId không hợp lệ'),
  url: httpUrlSchema,
  method: httpMethodSchema,
  headers: monitorHeadersSchema.optional(),
  body: z.string().max(10000).optional(),
  intervalSeconds: z
    .number()
    .int()
    .min(MONITOR_DEFAULTS.MIN_INTERVAL_SECONDS)
    .max(MONITOR_DEFAULTS.MAX_INTERVAL_SECONDS),
  timeoutMs: z
    .number()
    .int()
    .min(MONITOR_DEFAULTS.MIN_TIMEOUT_MS)
    .max(MONITOR_DEFAULTS.MAX_TIMEOUT_MS),
  expectedStatus: z
    .number()
    .int()
    .min(MONITOR_DEFAULTS.MIN_EXPECTED_STATUS)
    .max(MONITOR_DEFAULTS.MAX_EXPECTED_STATUS),
  failureThreshold: z
    .number()
    .int()
    .min(MONITOR_DEFAULTS.MIN_FAILURE_THRESHOLD)
    .max(MONITOR_DEFAULTS.MAX_FAILURE_THRESHOLD),
});

export const updateMonitorSchema = z.object({
  name: z.string().trim().min(2, 'Tên monitor tối thiểu 2 ký tự').max(100).optional(),
  url: httpUrlSchema.optional(),
  method: httpMethodSchema.optional(),
  headers: monitorHeadersSchema.nullable().optional(),
  body: z.string().max(10000).nullable().optional(),
  intervalSeconds: z
    .number()
    .int()
    .min(MONITOR_DEFAULTS.MIN_INTERVAL_SECONDS)
    .max(MONITOR_DEFAULTS.MAX_INTERVAL_SECONDS)
    .optional(),
  timeoutMs: z
    .number()
    .int()
    .min(MONITOR_DEFAULTS.MIN_TIMEOUT_MS)
    .max(MONITOR_DEFAULTS.MAX_TIMEOUT_MS)
    .optional(),
  expectedStatus: z
    .number()
    .int()
    .min(MONITOR_DEFAULTS.MIN_EXPECTED_STATUS)
    .max(MONITOR_DEFAULTS.MAX_EXPECTED_STATUS)
    .optional(),
  failureThreshold: z
    .number()
    .int()
    .min(MONITOR_DEFAULTS.MIN_FAILURE_THRESHOLD)
    .max(MONITOR_DEFAULTS.MAX_FAILURE_THRESHOLD)
    .optional(),
  isActive: z.boolean().optional(),
});

export const toggleMonitorSchema = z.object({
  isActive: z.boolean(),
});

export type CreateMonitorInput = z.infer<typeof createMonitorSchema>;
export type UpdateMonitorInput = z.infer<typeof updateMonitorSchema>;
export type ToggleMonitorInput = z.infer<typeof toggleMonitorSchema>;
