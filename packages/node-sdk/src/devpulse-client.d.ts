import type {
  DevPulseClientOptions,
  ErrorEventContext,
  HttpMetricEvent,
} from './sdk.types';
export declare class DevPulseClient {
  private readonly apiKey;
  private readonly ingestUrl;
  private readonly timeoutMs;
  private readonly maxBatchMetrics;
  private readonly maxBatchErrors;
  private readonly maxBufferSize;
  private readonly enabled;
  private readonly ignoreRoutes;
  private readonly onError?;
  private metricsBuffer;
  private errorsBuffer;
  private flushTimer;
  private isFlushing;
  constructor(options: DevPulseClientOptions);
  isRouteIgnored(route: string): boolean;
  recordMetric(metric: HttpMetricEvent): void;
  captureException(error: unknown, context?: ErrorEventContext): void;
  flush(): Promise<void>;
  shutdown(): Promise<void>;
}
