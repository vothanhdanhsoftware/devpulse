import type { LocalizedMessage, SupportedLocale } from '@devpulse/shared-types';

export interface LocaleContextValue {
  locale: SupportedLocale;
  setLocale: (locale: SupportedLocale) => void;
  pickText: (text: LocalizedMessage) => string;
}
