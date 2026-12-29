import type { Prisma } from '@prisma/client';
import type { HttpProbeParams, HttpProbeResult } from './monitor-worker.types';

const BODY_ALLOWED_METHODS = new Set(['POST', 'PUT', 'PATCH']);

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
