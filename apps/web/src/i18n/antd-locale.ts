import type { SupportedLocale } from '@devpulse/shared-types';
import type { Locale } from 'antd/es/locale';
import enUS from 'antd/locale/en_US';
import viVN from 'antd/locale/vi_VN';

export const ANTD_LOCALES: Record<SupportedLocale, Locale> = {
  vi: viVN,
  en: enUS,
};
