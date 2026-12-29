import { createContext, useCallback, useMemo, useState, type ReactNode } from 'react';
import type { LocalizedMessage, SupportedLocale } from '@devpulse/shared-types';
import { App } from '../components/ui/app';
import { ConfigProvider } from '../components/ui/config-provider';
import { appTheme } from '../configs/theme';
import {
  ANTD_LOCALES,
  getCurrentLocale,
  setStoredLocale,
  translate,
  type LocaleContextValue,
  type TranslationKey,
} from '../i18n';

export const LocaleContext = createContext<LocaleContextValue | undefined>(undefined);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<SupportedLocale>(() => getCurrentLocale());

  const setLocale = useCallback((next: SupportedLocale) => {
    setStoredLocale(next);
    setLocaleState(next);
  }, []);

  const pickText = useCallback(
    (text: LocalizedMessage) => text[locale] || text.vi,
    [locale],
  );

  const t = useCallback((key: TranslationKey) => translate(locale, key), [locale]);

  const value = useMemo<LocaleContextValue>(
    () => ({ locale, setLocale, pickText, t }),
    [locale, setLocale, pickText, t],
  );

  return (
    <LocaleContext.Provider value={value}>
      <ConfigProvider locale={ANTD_LOCALES[locale]} theme={appTheme}>
        <App>{children}</App>
      </ConfigProvider>
    </LocaleContext.Provider>
  );
}
