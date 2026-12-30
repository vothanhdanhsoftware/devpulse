'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.SDK_CONSTANTS = void 0;
exports.SDK_CONSTANTS = {
  API_KEY_HEADER: 'x-devpulse-api-key',
  DEFAULT_ENDPOINT: 'http://localhost:3001/api',
  DEFAULT_FLUSH_INTERVAL_MS: 5000,
  DEFAULT_TIMEOUT_MS: 3000,
  DEFAULT_MAX_BUFFER_SIZE: 1000,
  MAX_BATCH_METRICS: 200,
  MAX_BATCH_ERRORS: 50,
  MAX_ERROR_NAME_LENGTH: 120,
  MAX_ERROR_MESSAGE_LENGTH: 1000,
  MAX_STACK_LENGTH: 8000,
  DEFAULT_IGNORE_ROUTES: ['/api/health', '/health', '/favicon.ico'],
};
