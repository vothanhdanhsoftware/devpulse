export const ENV = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || '/api',
  API_TIMEOUT_MS: 10000,
  MODE: import.meta.env.MODE,
  IS_PRODUCTION: import.meta.env.PROD,
  APP_VERSION: typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.1.0',
} as const;
