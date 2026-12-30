import type { DevPulseClient } from './devpulse-client';
import type {
  ExpressLikeRequest,
  ExpressLikeResponse,
  ExpressNextFunction,
} from './sdk.types';
export declare function createDevPulseExpressMiddleware(
  client: DevPulseClient,
): (req: ExpressLikeRequest, res: ExpressLikeResponse, next: ExpressNextFunction) => void;
export declare function createDevPulseExpressErrorMiddleware(
  client: DevPulseClient,
): (
  err: unknown,
  req: ExpressLikeRequest,
  res: ExpressLikeResponse,
  next: ExpressNextFunction,
) => void;
