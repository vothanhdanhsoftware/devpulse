import type { DevPulseClient } from './devpulse-client';
import { resolveRequestRoute } from './route-normalizer.utils';
import type {
  ExpressLikeRequest,
  ExpressLikeResponse,
  ExpressNextFunction,
} from './sdk.types';

export function createDevPulseExpressMiddleware(client: DevPulseClient) {
  return (
    req: ExpressLikeRequest,
    res: ExpressLikeResponse,
    next: ExpressNextFunction,
  ): void => {
    const startedAt = performance.now();

    res.on('finish', () => {
      client.recordMetric({
        method: req.method ?? 'GET',
        route: resolveRequestRoute(req),
        statusCode: res.statusCode ?? 200,
        durationMs: Math.round(performance.now() - startedAt),
      });
    });

    next();
  };
}

export function createDevPulseExpressErrorMiddleware(client: DevPulseClient) {
  return (
    err: unknown,
    req: ExpressLikeRequest,
    res: ExpressLikeResponse,
    next: ExpressNextFunction,
  ): void => {
    const statusCode = res.statusCode && res.statusCode >= 400 ? res.statusCode : 500;
    client.captureException(err, {
      method: req.method ?? 'GET',
      route: resolveRequestRoute(req),
      statusCode,
    });
    next(err);
  };
}
