# @devpulse/nestjs-sdk

Official NestJS telemetry SDK for DevPulse. Built on top of `@devpulse/node-sdk` with a global `DevPulseInterceptor` that automatically captures HTTP latency, status codes, and unhandled 5xx exceptions without interfering with your custom `ExceptionFilter`.

## Quick Start (5 lines)

```ts
import { Module } from '@nestjs/common';
import { DevPulseModule } from '@devpulse/nestjs-sdk';

@Module({
  imports: [
    DevPulseModule.forRoot({
      apiKey: process.env.DEVPULSE_API_KEY!,
      endpoint: process.env.DEVPULSE_ENDPOINT ?? 'http://localhost:3001/api',
    }),
  ],
})
export class AppModule {}
```

## Async Configuration (`ConfigService`)

```ts
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DevPulseModule } from '@devpulse/nestjs-sdk';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DevPulseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        apiKey: config.get<string>('DEVPULSE_API_KEY', ''),
        endpoint: config.get<string>('DEVPULSE_ENDPOINT', 'http://localhost:3001/api'),
        enabled: config.get<string>('NODE_ENV') !== 'test',
      }),
    }),
  ],
})
export class AppModule {}
```

## Manual Error Capture (`@InjectDevPulse()`)

```ts
import { Injectable } from '@nestjs/common';
import { DevPulseClient, InjectDevPulse } from '@devpulse/nestjs-sdk';

@Injectable()
export class BillingService {
  constructor(@InjectDevPulse() private readonly devpulse: DevPulseClient) {}

  async processJob(): Promise<void> {
    try {
      // background job logic
    } catch (error) {
      this.devpulse.captureException(error, { route: 'job:billing' });
      throw error;
    }
  }
}
```
