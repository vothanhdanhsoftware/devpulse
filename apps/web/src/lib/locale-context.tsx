import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { App as AntdApp, ConfigProvider, theme } from 'antd';
import enUS from 'antd/locale/en_US';
import viVN from 'antd/locale/vi_VN';
import type { LocalizedMessage, SupportedLocale } from '@devpulse/shared-types';
import { getCurrentLocale, setStoredLocale } from './locale';
import type { LocaleContextValue } from './locale.types';

const LocaleContext = createContext<LocaleContextValue | undefined>(undefined);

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

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      setLocale,
      pickText,
    }),
    [locale, setLocale, pickText],
  );

  return (
    <LocaleContext.Provider value={value}>
      <ConfigProvider
        locale={locale === 'en' ? enUS : viVN}
        theme={{
          algorithm: theme.defaultAlgorithm,
          token: {
            colorPrimary: '#2563eb',
            borderRadius: 8,
          },
        }}
      >
        <AntdApp>{children}</AntdApp>
      </ConfigProvider>
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error('useLocale must be used inside LocaleProvider');
  }
  return ctx;
}
