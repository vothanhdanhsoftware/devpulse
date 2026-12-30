import {
  CallHandler,
  ExecutionContext,
  HttpException,
  Inject,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { performance } from 'node:perf_hooks';
import { Observable, catchError, tap, throwError } from 'rxjs';
import { DevPulseClient, resolveRequestRoute } from '@devpulse/node-sdk';
import {
  DEVPULSE_CLIENT_TOKEN,
  DEVPULSE_OPTIONS_TOKEN,
  type DevPulseModuleOptions,
  type NestHttpRequestLike,
  type NestHttpResponseLike,
} from './nestjs-sdk.types';

@Injectable()
export class DevPulseInterceptor implements NestInterceptor {
  constructor(
    @Inject(DEVPULSE_CLIENT_TOKEN)
    private readonly client: DevPulseClient,
    @Inject(DEVPULSE_OPTIONS_TOKEN)
    private readonly options: DevPulseModuleOptions,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') {
      return next.handle();
    }

    const autoInstrumentHttp = this.options.autoInstrumentHttp ?? true;
    const autoCaptureErrors = this.options.autoCaptureErrors ?? true;
    const capture4xxErrors = this.options.capture4xxErrors ?? false;

    if (!autoInstrumentHttp && !autoCaptureErrors) {
      return next.handle();
    }

    const http = context.switchToHttp();
    const request = http.getRequest<NestHttpRequestLike>();
    const response = http.getResponse<NestHttpResponseLike>();
    const startedAt = performance.now();

    return next.handle().pipe(
      tap(() => {
        if (!autoInstrumentHttp) {
          return;
        }
        const durationMs = Math.max(0, Math.round(performance.now() - startedAt));
        const method = (request.method ?? 'GET').toUpperCase();
        const route = resolveRequestRoute(request);
        const statusCode = response.statusCode ?? 200;

        this.client.recordMetric({
          method,
          route,
          statusCode,
          durationMs,
        });
      }),
      catchError((error: unknown) => {
        const durationMs = Math.max(0, Math.round(performance.now() - startedAt));
        const method = (request.method ?? 'GET').toUpperCase();
        const route = resolveRequestRoute(request);
        const statusCode = error instanceof HttpException ? error.getStatus() : 500;

        if (autoInstrumentHttp) {
          this.client.recordMetric({
            method,
            route,
            statusCode,
            durationMs,
          });
        }

        if (
          autoCaptureErrors &&
          (statusCode >= 500 || (capture4xxErrors && statusCode >= 400))
        ) {
          this.client.captureException(error, {
            method,
            route,
            statusCode,
          });
        }

        return throwError(() => error);
      }),
    );
  }
}
