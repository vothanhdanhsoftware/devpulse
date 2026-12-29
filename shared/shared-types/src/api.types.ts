export type SupportedLocale = 'vi' | 'en';

export interface LocalizedMessage {
  vi: string;
  en: string;
}

export interface ErrorType {
  errorCode: string;
  message: LocalizedMessage;
}

export interface SuccessType {
  successCode: string;
  message: LocalizedMessage;
}

export interface ApiSuccessResponse<T> {
  success: true;
  successCode?: string;
  message?: LocalizedMessage;
  data: T;
  timestamp: string;
}

export interface ApiErrorResponse {
  success: false;
  statusCode: number;
  errorCode: string;
  message: LocalizedMessage;
  errors?: Record<string, string[]>;
  timestamp: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}
