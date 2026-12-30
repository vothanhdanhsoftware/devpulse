import type { ExpressLikeRequest } from './sdk.types';

const UUID_SEGMENT_REGEX =
  /\/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}(?=\/|$)/gi;
const OBJECT_ID_SEGMENT_REGEX = /\/[0-9a-f]{24}(?=\/|$)/gi;
const NUMERIC_SEGMENT_REGEX = /\/\d+(?=\/|$)/g;

export function resolveRequestRoute(req: ExpressLikeRequest): string {
  if (req.route?.path) {
    return `${req.baseUrl ?? ''}${req.route.path}`;
  }
  return req.originalUrl ?? req.url ?? '/';
}

export function normalizeHttpRoute(rawPath: string): string {
  const withoutQuery = rawPath.split('?')[0]?.trim() || '/';
  const collapsed = withoutQuery.replace(/\/{2,}/g, '/');
  return collapsed
    .replace(UUID_SEGMENT_REGEX, '/:id')
    .replace(OBJECT_ID_SEGMENT_REGEX, '/:id')
    .replace(NUMERIC_SEGMENT_REGEX, '/:id')
    .slice(0, 250);
}

export function shouldIgnoreRoute(route: string, ignoreRoutes: string[]): boolean {
  const normalized = route.split('?')[0]?.trim() || '/';
  return ignoreRoutes.some(
    (pattern) => normalized === pattern || normalized.startsWith(`${pattern}/`),
  );
}
