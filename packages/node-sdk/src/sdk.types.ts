export interface DevPulseClientOptions {
  /** API Key created in DevPulse (/api-keys), scoped to a Project & Environment. */
  apiKey: string;
  /** DevPulse API base URL, e.g. https://api.devpulse.dev/api (default: http://localhost:3001/api). */
  endpoint?: string;
  /** Auto-flush interval in milliseconds (default: 5000). */
  flushIntervalMs?: number;
  /** HTTP timeout for sending telemetry batches in milliseconds (default: 3000). */
  timeoutMs?: number;
  /** Max HTTP metrics sent per batch (default: 200). */
  maxBatchMetrics?: number;
  /** Max error events sent per batch (default: 50). */
  maxBatchErrors?: number;
  /** Max buffered items in memory per queue before dropping oldest (default: 1000). */
  maxBufferSize?: number;
  /** Set false to disable telemetry without removing SDK wiring (default: true). */
  enabled?: boolean;
  /** Routes to ignore from HTTP metrics (default: ['/api/health', '/health', '/favicon.ico']). */
  ignoreRoutes?: string[];
  /** Optional debug callback invoked when a background flush fails. */
  onError?: (error: unknown) => void;
}

export interface HttpMetricEvent {
  method: string;
  route: string;
  statusCode: number;
  durationMs: number;
  recordedAt?: string;
}

export interface ErrorEventContext {
  route?: string;
  method?: string;
  statusCode?: number;
  occurredAt?: string;
}

export interface ErrorEventPayload {
  name: string;
  message: string;
  stack?: string;
  route?: string;
  method?: string;
  statusCode?: number;
  occurredAt?: string;
}

export interface ExpressLikeRequest {
  method?: string;
  originalUrl?: string;
  url?: string;
  baseUrl?: string;
  route?: {
    path?: string;
  };
}

export interface ExpressLikeResponse {
  statusCode?: number;
  on: (event: 'finish', listener: () => void) => void;
}

export type ExpressNextFunction = (err?: unknown) => void;
