import { Inject } from '@nestjs/common';
import { DEVPULSE_CLIENT_TOKEN } from './nestjs-sdk.types';

/**
 * Parameter decorator to inject the singleton DevPulseClient instance.
 */
export function InjectDevPulse(): ParameterDecorator {
  return Inject(DEVPULSE_CLIENT_TOKEN);
}
