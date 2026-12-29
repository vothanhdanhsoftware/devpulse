import { createContext, useCallback, useMemo, useState, type ReactNode } from 'react';
import type { LocalizedMessage, SupportedLocale } from '@devpulse/shared-types';
import { App } from '../components/ui/app';
import { ConfigProvider } from '../components/ui/config-provider';
import { appTheme } from '../configs/theme';
import {
  ANTD_LOCALES,
  getCurrentLocale,
  i18n,
  setStoredLocale,
  type LocaleContextValue,
} from '../i18n';

export const LocaleContext = createContext<LocaleContextValue | undefined>(undefined);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<SupportedLocale>(() => getCurrentLocale());

  const setLocale = useCallback((next: SupportedLocale) => {
    setStoredLocale(next);
    void i18n.changeLanguage(next);
    setLocaleState(next);
  }, []);

  const pickText = useCallback(
    (text: LocalizedMessage) => text[locale] || text.vi,
    [locale],
  );

  const value = useMemo<LocaleContextValue>(
    () => ({ locale, setLocale, pickText }),
    [locale, setLocale, pickText],
  );

  return (
    <LocaleContext.Provider value={value}>
      <ConfigProvider locale={ANTD_LOCALES[locale]} theme={appTheme}>
        <App>{children}</App>
      </ConfigProvider>
    </LocaleContext.Provider>
  );
}
