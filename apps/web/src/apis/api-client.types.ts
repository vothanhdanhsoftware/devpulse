import type { InternalAxiosRequestConfig } from 'axios';

export interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retried?: boolean;
}
