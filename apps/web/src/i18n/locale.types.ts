import type { LocalizedMessage, SupportedLocale } from '@devpulse/shared-types';

export interface LocaleContextValue {
  locale: SupportedLocale;
  setLocale: (locale: SupportedLocale) => void;
  /** Chọn đúng ngôn ngữ cho message song ngữ `{ vi, en }` do API trả về. */
  pickText: (text: LocalizedMessage) => string;
}
