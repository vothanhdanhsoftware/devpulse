import { z } from 'zod';
import { ERROR_GROUP_STATUS_VALUES, TELEMETRY_LIMITS } from '@devpulse/shared-constants';

export const errorGroupStatusSchema = z.enum(ERROR_GROUP_STATUS_VALUES);

export const ingestHttpMetricSchema = z.object({
  method: z.string().trim().toUpperCase().min(2).max(16),
  route: z.string().trim().min(1).max(TELEMETRY_LIMITS.MAX_ROUTE_LENGTH),
  statusCode: z.number().int().min(100).max(599),
  durationMs: z.number().int().min(0).max(600_000),
  recordedAt: z.string().datetime().optional(),
});

export const ingestErrorSchema = z.object({
  name: z.string().trim().min(1).max(TELEMETRY_LIMITS.MAX_ERROR_NAME_LENGTH),
  message: z.string().trim().min(1).max(TELEMETRY_LIMITS.MAX_ERROR_MESSAGE_LENGTH),
  stack: z.string().max(TELEMETRY_LIMITS.MAX_STACK_LENGTH).optional(),
  route: z.string().trim().max(TELEMETRY_LIMITS.MAX_ROUTE_LENGTH).optional(),
  method: z.string().trim().toUpperCase().max(16).optional(),
  statusCode: z.number().int().min(100).max(599).optional(),
  occurredAt: z.string().datetime().optional(),
});

export const ingestTelemetryBatchSchema = z
  .object({
    metrics: z
      .array(ingestHttpMetricSchema)
      .max(TELEMETRY_LIMITS.MAX_BATCH_METRICS)
      .default([]),
    errors: z.array(ingestErrorSchema).max(TELEMETRY_LIMITS.MAX_BATCH_ERRORS).default([]),
  })
  .refine(
    (data) => data.metrics.length > 0 || data.errors.length > 0,
    'Batch phải chứa ít nhất 1 metric hoặc 1 error event',
  );

export const updateErrorGroupStatusSchema = z.object({
  status: errorGroupStatusSchema,
});

export type IngestTelemetryBatchInput = z.infer<typeof ingestTelemetryBatchSchema>;
export type UpdateErrorGroupStatusInput = z.infer<typeof updateErrorGroupStatusSchema>;
