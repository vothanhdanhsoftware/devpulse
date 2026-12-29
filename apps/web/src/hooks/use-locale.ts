import { useContext } from 'react';
import type { LocaleContextValue } from '../i18n';
import { LocaleContext } from '../stores/locale.store';

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error('useLocale must be used inside LocaleProvider');
  }
  return ctx;
}
