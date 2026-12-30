export const ENV = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || '/api',
  API_TIMEOUT_MS: 10000,
  MODE: import.meta.env.MODE,
  IS_PRODUCTION: import.meta.env.PROD,
} as const;
