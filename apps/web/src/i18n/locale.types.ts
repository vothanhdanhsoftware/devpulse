import type { LocalizedMessage, SupportedLocale } from '@devpulse/shared-types';
import type { TranslationKey } from './i18n.types';

export interface LocaleContextValue {
  locale: SupportedLocale;
  setLocale: (locale: SupportedLocale) => void;
  /** Chọn đúng ngôn ngữ cho message song ngữ `{ vi, en }` do API trả về. */
  pickText: (text: LocalizedMessage) => string;
  /** Dịch text giao diện theo key đã khai báo trong `i18n/locales`. */
  t: (key: TranslationKey) => string;
}
