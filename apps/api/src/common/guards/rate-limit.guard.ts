import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { commonErrorTypes } from '../code-type';

export interface RateLimitOptions {
  limit: number;
  windowMs: number;
}

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const RATE_LIMIT_METADATA_KEY = 'devpulse:rate-limit';
const DEFAULT_LIMIT = 30;
const DEFAULT_WINDOW_MS = 60_000;
const MAX_BUCKETS = 5_000;

export const RateLimit = (options: RateLimitOptions) =>
  SetMetadata(RATE_LIMIT_METADATA_KEY, options);

@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly buckets = new Map<string, RateLimitBucket>();

  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const options = this.reflector.getAllAndOverride<RateLimitOptions | undefined>(
      RATE_LIMIT_METADATA_KEY,
      [context.getHandler(), context.getClass()],
    );

    const limit = options?.limit ?? DEFAULT_LIMIT;
    const windowMs = options?.windowMs ?? DEFAULT_WINDOW_MS;

    const req = context.switchToHttp().getRequest<Request>();
    const forwardedFor = req.headers['x-forwarded-for'];
    const rawIp =
      typeof forwardedFor === 'string'
        ? forwardedFor.split(',')[0]?.trim()
        : Array.isArray(forwardedFor)
          ? forwardedFor[0]
          : req.ip;
    const clientIp = rawIp || 'unknown';
    const key = `${req.method}:${req.path}:${clientIp}`;
    const now = Date.now();

    if (this.buckets.size > MAX_BUCKETS) {
      this.evictExpired(now);
    }

    const existing = this.buckets.get(key);
    if (!existing || existing.resetAt <= now) {
      this.buckets.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }

    if (existing.count >= limit) {
      throw new HttpException(
        commonErrorTypes().TOO_MANY_REQUESTS,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    existing.count += 1;
    return true;
  }

  private evictExpired(now: number): void {
    for (const [key, bucket] of this.buckets.entries()) {
      if (bucket.resetAt <= now) {
        this.buckets.delete(key);
      }
    }
  }
}
