import type { Prisma } from '@prisma/client';
import type { HttpProbeParams, HttpProbeResult } from './monitor-worker.types';

const BODY_ALLOWED_METHODS = new Set(['POST', 'PUT', 'PATCH']);

const PRIVATE_IPV4_PATTERNS = [
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^169\.254\./,
  /^0\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
];

function isBlockedPrivateTarget(rawUrl: string): boolean {
  if (process.env.NODE_ENV !== 'production') {
    return false;
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return true;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return true;
  }

  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    host === 'localhost' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    !host.includes('.')
  ) {
    return true;
  }

  return PRIVATE_IPV4_PATTERNS.some((pattern) => pattern.test(host));
}

function parseCustomHeaders(raw: Prisma.JsonValue | null): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }

  const parsed: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === 'string' && key.trim().length > 0) {
      parsed[key] = value;
    }
  }
  return parsed;
}

export async function executeHttpProbe(
  params: HttpProbeParams,
): Promise<HttpProbeResult> {
  if (isBlockedPrivateTarget(params.url)) {
    return {
      isUp: false,
      statusCode: null,
      responseTimeMs: 0,
      errorMessage:
        'Target host is blocked by security policy (private/internal network)',
      checkedAt: new Date(),
    };
  }

  const controller = new AbortController();
  const timeoutHandle = setTimeout(() => controller.abort(), params.timeoutMs);
  const startedAt = performance.now();

  try {
    const headers: Record<string, string> = {
      'User-Agent': 'DevPulse-Monitor/1.0',
      ...parseCustomHeaders(params.headers),
    };

    const requestInit: RequestInit = {
      method: params.method,
      headers,
      redirect: 'follow',
      signal: controller.signal,
    };

    if (params.body && BODY_ALLOWED_METHODS.has(params.method)) {
      requestInit.body = params.body;
    }

    const response = await fetch(params.url, requestInit);
    const responseTimeMs = Math.max(0, Math.round(performance.now() - startedAt));
    const isUp = response.status === params.expectedStatus;

    // Drain body cleanly to avoid leaking sockets
    if (response.body) {
      await response.body.cancel().catch(() => undefined);
    }

    return {
      isUp,
      statusCode: response.status,
      responseTimeMs,
      errorMessage: isUp
        ? null
        : `Unexpected HTTP status ${response.status} (expected ${params.expectedStatus})`,
      checkedAt: new Date(),
    };
  } catch (error) {
    const responseTimeMs = Math.max(0, Math.round(performance.now() - startedAt));
    const isAbort = error instanceof Error && error.name === 'AbortError';
    const message = isAbort
      ? `Request timed out after ${params.timeoutMs}ms`
      : error instanceof Error
        ? error.message
        : 'Unknown network error';

    return {
      isUp: false,
      statusCode: null,
      responseTimeMs,
      errorMessage: message.slice(0, 500),
      checkedAt: new Date(),
    };
  } finally {
    clearTimeout(timeoutHandle);
  }
}
