import type { LocalizedMessage, SupportedLocale } from '@devpulse/shared-types';
import { STORAGE_KEYS } from '../configs/storage';

export const DEFAULT_LOCALE: SupportedLocale = 'vi';

export function getCurrentLocale(): SupportedLocale {
  const saved = localStorage.getItem(STORAGE_KEYS.LOCALE);
  return saved === 'en' || saved === 'vi' ? saved : DEFAULT_LOCALE;
}

export function setStoredLocale(locale: SupportedLocale): void {
  localStorage.setItem(STORAGE_KEYS.LOCALE, locale);
}

export function resolveLocalizedMessage(
  message: LocalizedMessage | string | undefined,
  locale: SupportedLocale = getCurrentLocale(),
): string | undefined {
  if (!message) {
    return undefined;
  }
  if (typeof message === 'string') {
    return message;
  }
  return message[locale] || message.vi || message.en;
}
