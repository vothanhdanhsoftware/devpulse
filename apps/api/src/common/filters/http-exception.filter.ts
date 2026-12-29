import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import type {
  ApiErrorResponse,
  ErrorType,
  LocalizedMessage,
} from '@devpulse/shared-types';
import { commonErrorTypes } from '../code-type';

function isLocalizedMessage(val: unknown): val is LocalizedMessage {
  if (typeof val !== 'object' || val === null) {
    return false;
  }
  const record = val as Record<string, unknown>;
  return typeof record.vi === 'string' && typeof record.en === 'string';
}

function fallbackErrorByStatus(status: number): ErrorType {
  const common = commonErrorTypes();
  switch (status) {
    case HttpStatus.BAD_REQUEST:
      return common.VALIDATION_ERROR;
    case HttpStatus.UNAUTHORIZED:
      return common.UNAUTHORIZED;
    case HttpStatus.FORBIDDEN:
      return common.FORBIDDEN;
    case HttpStatus.NOT_FOUND:
      return common.NOT_FOUND;
    case HttpStatus.CONFLICT:
      return common.CONFLICT;
    default:
      return common.INTERNAL_SERVER_ERROR;
  }
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let resolvedError: ErrorType = commonErrorTypes().INTERNAL_SERVER_ERROR;
    let errors: Record<string, string[]> | undefined;

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      resolvedError = fallbackErrorByStatus(statusCode);
      const resBody = exception.getResponse();

      if (typeof resBody === 'object' && resBody !== null) {
        const record = resBody as Record<string, unknown>;
        if (typeof record.errorCode === 'string' && isLocalizedMessage(record.message)) {
          resolvedError = {
            errorCode: record.errorCode,
            message: record.message,
          };
        }
        if (typeof record.errors === 'object' && record.errors !== null) {
          errors = record.errors as Record<string, string[]>;
        }
      }
    } else {
      this.logger.error(
        'Unhandled exception',
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    const body: ApiErrorResponse = {
      success: false,
      statusCode,
      errorCode: resolvedError.errorCode,
      message: resolvedError.message,
      ...(errors ? { errors } : {}),
      timestamp: new Date().toISOString(),
    };

    response.status(statusCode).json(body);
  }
}
