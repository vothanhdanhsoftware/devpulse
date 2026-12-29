import type { LocalizedMessage, SupportedLocale } from '@devpulse/shared-types';
import { STORAGE_KEYS } from '../configs/storage';
import type { Dictionary, TranslationKey } from './i18n.types';
import { en } from './locales/en';
import { vi } from './locales/vi';

export const DEFAULT_LOCALE: SupportedLocale = 'vi';

export const DICTIONARIES: Record<SupportedLocale, Dictionary> = { vi, en };

export function translate(locale: SupportedLocale, key: TranslationKey): string {
  return DICTIONARIES[locale][key] ?? DICTIONARIES[DEFAULT_LOCALE][key];
}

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
