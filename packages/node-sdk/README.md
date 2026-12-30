# @devpulse/node-sdk

Lightweight, **fail-open** Node.js & Express telemetry SDK for DevPulse. Automatically buffers HTTP request metrics and runtime exceptions in memory and flushes them in batches to `POST /api/ingest/batch`.

## Highlights

- **Fail-open by design:** Bounded in-memory queue, HTTP timeout via `AbortController`, and swallowed network failures so telemetry never slows down or crashes your production server.
- **Route normalization:** Replaces UUIDs and numeric IDs (e.g. `/api/orders/123` → `/api/orders/:id`) to prevent cardinality explosion.
- **Zero runtime dependencies:** Uses native Node.js `fetch` and `perf_hooks`.

## Usage (Standalone Node.js)

```ts
import { DevPulseClient } from '@devpulse/node-sdk';

const devpulse = new DevPulseClient({
  apiKey: process.env.DEVPULSE_API_KEY!,
  endpoint: process.env.DEVPULSE_ENDPOINT ?? 'http://localhost:3001/api',
});

devpulse.recordMetric({
  method: 'POST',
  route: '/api/orders',
  statusCode: 201,
  durationMs: 42,
});

try {
  // your code
} catch (error) {
  devpulse.captureException(error, {
    method: 'POST',
    route: '/api/orders',
    statusCode: 500,
  });
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  await devpulse.shutdown();
  process.exit(0);
});
```

## Usage (Express)

```ts
import express from 'express';
import {
  DevPulseClient,
  createDevPulseExpressMiddleware,
  createDevPulseExpressErrorMiddleware,
} from '@devpulse/node-sdk';

const app = express();
const devpulse = new DevPulseClient({
  apiKey: process.env.DEVPULSE_API_KEY!,
  endpoint: 'http://localhost:3001/api',
});

app.use(createDevPulseExpressMiddleware(devpulse));

// ...your routes...

app.use(createDevPulseExpressErrorMiddleware(devpulse));
```
