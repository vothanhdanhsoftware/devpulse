import { HTTP_HEADERS, TELEMETRY_LIMITS } from '@devpulse/shared-constants';
import { normalizeHttpRoute, shouldIgnoreRoute } from './route-normalizer.utils';
import type {
  DevPulseClientOptions,
  ErrorEventContext,
  ErrorEventPayload,
  HttpMetricEvent,
} from './sdk.types';

const DEFAULT_ENDPOINT = 'http://localhost:3001/api';
const DEFAULT_FLUSH_INTERVAL_MS = 5000;
const DEFAULT_TIMEOUT_MS = 3000;
const DEFAULT_MAX_BUFFER_SIZE = 1000;
const DEFAULT_IGNORE_ROUTES = ['/api/health', '/health', '/favicon.ico'];

export class DevPulseClient {
  private readonly apiKey: string;
  private readonly ingestUrl: string;
  private readonly timeoutMs: number;
  private readonly maxBatchMetrics: number;
  private readonly maxBatchErrors: number;
  private readonly maxBufferSize: number;
  private readonly enabled: boolean;
  private readonly ignoreRoutes: string[];
  private readonly onError?: (error: unknown) => void;

  private metricsBuffer: HttpMetricEvent[] = [];
  private errorsBuffer: ErrorEventPayload[] = [];
  private flushTimer: ReturnType<typeof setInterval> | null = null;
  private isFlushing = false;

  constructor(options: DevPulseClientOptions) {
    this.apiKey = options.apiKey.trim();
    const baseEndpoint = (options.endpoint ?? DEFAULT_ENDPOINT).replace(/\/$/, '');
    this.ingestUrl = `${baseEndpoint}/ingest/batch`;
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.maxBatchMetrics = Math.min(
      options.maxBatchMetrics ?? TELEMETRY_LIMITS.MAX_BATCH_METRICS,
      TELEMETRY_LIMITS.MAX_BATCH_METRICS,
    );
    this.maxBatchErrors = Math.min(
      options.maxBatchErrors ?? TELEMETRY_LIMITS.MAX_BATCH_ERRORS,
      TELEMETRY_LIMITS.MAX_BATCH_ERRORS,
    );
    this.maxBufferSize = options.maxBufferSize ?? DEFAULT_MAX_BUFFER_SIZE;
    this.enabled = (options.enabled ?? true) && this.apiKey.length > 0;
    this.ignoreRoutes = options.ignoreRoutes ?? DEFAULT_IGNORE_ROUTES;
    this.onError = options.onError;

    if (this.enabled) {
      const intervalMs = Math.max(
        options.flushIntervalMs ?? DEFAULT_FLUSH_INTERVAL_MS,
        1000,
      );
      this.flushTimer = setInterval(() => {
        void this.flush();
      }, intervalMs);
      this.flushTimer.unref();
    }
  }

  isRouteIgnored(route: string): boolean {
    return shouldIgnoreRoute(route, this.ignoreRoutes);
  }

  recordMetric(metric: HttpMetricEvent): void {
    if (!this.enabled) {
      return;
    }

    const route = normalizeHttpRoute(metric.route);
    if (this.isRouteIgnored(route)) {
      return;
    }

    if (this.metricsBuffer.length >= this.maxBufferSize) {
      this.metricsBuffer.shift();
    }

    this.metricsBuffer.push({
      method: metric.method.toUpperCase().slice(0, 16),
      route,
      statusCode: Math.min(Math.max(Math.round(metric.statusCode), 100), 599),
      durationMs: Math.max(0, Math.round(metric.durationMs)),
      recordedAt: metric.recordedAt ?? new Date().toISOString(),
    });

    if (this.metricsBuffer.length >= this.maxBatchMetrics) {
      void this.flush();
    }
  }

  captureException(error: unknown, context?: ErrorEventContext): void {
    if (!this.enabled) {
      return;
    }

    const errName = error instanceof Error && error.name ? error.name : 'Error';
    const errMessage =
      error instanceof Error
        ? error.message || errName
        : typeof error === 'string'
          ? error
          : 'Unknown error';
    const errStack = error instanceof Error ? error.stack : undefined;

    if (this.errorsBuffer.length >= this.maxBufferSize) {
      this.errorsBuffer.shift();
    }

    this.errorsBuffer.push({
      name: errName.slice(0, TELEMETRY_LIMITS.MAX_ERROR_NAME_LENGTH),
      message: errMessage.slice(0, TELEMETRY_LIMITS.MAX_ERROR_MESSAGE_LENGTH),
      stack: errStack ? errStack.slice(0, TELEMETRY_LIMITS.MAX_STACK_LENGTH) : undefined,
      route: context?.route ? normalizeHttpRoute(context.route) : undefined,
      method: context?.method ? context.method.toUpperCase().slice(0, 16) : undefined,
      statusCode: context?.statusCode,
      occurredAt: context?.occurredAt ?? new Date().toISOString(),
    });

    if (this.errorsBuffer.length >= this.maxBatchErrors) {
      void this.flush();
    }
  }

  async flush(): Promise<void> {
    if (!this.enabled || this.isFlushing) {
      return;
    }
    if (this.metricsBuffer.length === 0 && this.errorsBuffer.length === 0) {
      return;
    }

    this.isFlushing = true;
    const metrics = this.metricsBuffer.splice(0, this.maxBatchMetrics);
    const errors = this.errorsBuffer.splice(0, this.maxBatchErrors);

    const controller = new AbortController();
    const timeoutHandle = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(this.ingestUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          [HTTP_HEADERS.API_KEY]: this.apiKey,
        },
        body: JSON.stringify({ metrics, errors }),
        signal: controller.signal,
      });

      if (!response.ok) {
        this.onError?.(new Error(`DevPulse ingest returned HTTP ${response.status}`));
      }
    } catch (error) {
      // Fail-open: never throw or crash the host application
      this.onError?.(error);
    } finally {
      clearTimeout(timeoutHandle);
      this.isFlushing = false;
    }
  }

  async shutdown(): Promise<void> {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }
    await this.flush();
  }
}
