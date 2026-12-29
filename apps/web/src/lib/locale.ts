import type { LocalizedMessage, SupportedLocale } from '@devpulse/shared-types';

export const LOCALE_STORAGE_KEY = 'devpulse_locale';

export function getCurrentLocale(): SupportedLocale {
  const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
  return saved === 'en' ? 'en' : 'vi';
}

export function setStoredLocale(locale: SupportedLocale): void {
  localStorage.setItem(LOCALE_STORAGE_KEY, locale);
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
