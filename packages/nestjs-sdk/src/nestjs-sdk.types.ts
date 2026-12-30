import type {
  InjectionToken,
  ModuleMetadata,
  OptionalFactoryDependency,
} from '@nestjs/common';
import type { DevPulseClientOptions } from '@devpulse/node-sdk';

export const DEVPULSE_OPTIONS_TOKEN = Symbol('DEVPULSE_OPTIONS_TOKEN');
export const DEVPULSE_CLIENT_TOKEN = Symbol('DEVPULSE_CLIENT_TOKEN');

export interface DevPulseModuleOptions extends DevPulseClientOptions {
  /** Automatically record HTTP metrics for every NestJS HTTP route (default: true). */
  autoInstrumentHttp?: boolean;
  /** Automatically capture unhandled / 5xx exceptions from HTTP handlers (default: true). */
  autoCaptureErrors?: boolean;
  /** Also capture 4xx HttpExceptions as error events (default: false). */
  capture4xxErrors?: boolean;
}

export interface DevPulseModuleAsyncOptions extends Pick<ModuleMetadata, 'imports'> {
  inject?: Array<InjectionToken | OptionalFactoryDependency>;
  useFactory: (
    ...args: never[]
  ) => Promise<DevPulseModuleOptions> | DevPulseModuleOptions;
}

export interface NestHttpRequestLike {
  method?: string;
  originalUrl?: string;
  url?: string;
  baseUrl?: string;
  route?: {
    path?: string;
  };
}

export interface NestHttpResponseLike {
  statusCode?: number;
}
