import { DynamicModule, Global, Inject, Module, OnModuleDestroy } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { DevPulseClient } from '@devpulse/node-sdk';
import { DevPulseInterceptor } from './devpulse.interceptor';
import {
  DEVPULSE_CLIENT_TOKEN,
  DEVPULSE_OPTIONS_TOKEN,
  type DevPulseModuleAsyncOptions,
  type DevPulseModuleOptions,
} from './nestjs-sdk.types';

@Global()
@Module({})
export class DevPulseModule implements OnModuleDestroy {
  constructor(
    @Inject(DEVPULSE_CLIENT_TOKEN)
    private readonly client: DevPulseClient,
  ) {}

  static forRoot(options: DevPulseModuleOptions): DynamicModule {
    return {
      module: DevPulseModule,
      providers: [
        {
          provide: DEVPULSE_OPTIONS_TOKEN,
          useValue: options,
        },
        {
          provide: DEVPULSE_CLIENT_TOKEN,
          useFactory: (): DevPulseClient => new DevPulseClient(options),
        },
        {
          provide: DevPulseClient,
          useExisting: DEVPULSE_CLIENT_TOKEN,
        },
        {
          provide: APP_INTERCEPTOR,
          useClass: DevPulseInterceptor,
        },
      ],
      exports: [DEVPULSE_CLIENT_TOKEN, DevPulseClient],
    };
  }

  static forRootAsync(options: DevPulseModuleAsyncOptions): DynamicModule {
    return {
      module: DevPulseModule,
      imports: options.imports ?? [],
      providers: [
        {
          provide: DEVPULSE_OPTIONS_TOKEN,
          useFactory: options.useFactory,
          inject: options.inject ?? [],
        },
        {
          provide: DEVPULSE_CLIENT_TOKEN,
          useFactory: (resolvedOptions: DevPulseModuleOptions): DevPulseClient =>
            new DevPulseClient(resolvedOptions),
          inject: [DEVPULSE_OPTIONS_TOKEN],
        },
        {
          provide: DevPulseClient,
          useExisting: DEVPULSE_CLIENT_TOKEN,
        },
        {
          provide: APP_INTERCEPTOR,
          useClass: DevPulseInterceptor,
        },
      ],
      exports: [DEVPULSE_CLIENT_TOKEN, DevPulseClient],
    };
  }

  async onModuleDestroy(): Promise<void> {
    await this.client.shutdown();
  }
}
