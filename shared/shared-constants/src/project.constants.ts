import type { EnvironmentType } from '@devpulse/shared-types';

export const API_KEY_PREFIX = 'dp_live_';

export const DEFAULT_ENVIRONMENTS: ReadonlyArray<{
  name: string;
  slug: string;
  type: EnvironmentType;
}> = [
  { name: 'Development', slug: 'development', type: 'DEVELOPMENT' },
  { name: 'Staging', slug: 'staging', type: 'STAGING' },
  { name: 'Production', slug: 'production', type: 'PRODUCTION' },
];
