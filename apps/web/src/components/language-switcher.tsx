import type { ReactElement } from 'react';
import type { SupportedLocale } from '@devpulse/shared-types';
import enFlagUrl from '../assets/flags/en.svg';
import viFlagUrl from '../assets/flags/vi.svg';
import { useLocale } from '../hooks';
import { Select } from './ui';

const LANGUAGE_OPTIONS: Record<
  SupportedLocale,
  { shortLabel: string; fullLabel: string; flagUrl: string }
> = {
  vi: { shortLabel: 'VI', fullLabel: 'Tiếng Việt', flagUrl: viFlagUrl },
  en: { shortLabel: 'EN', fullLabel: 'English', flagUrl: enFlagUrl },
};

const SELECT_OPTIONS: Array<{ value: SupportedLocale; label: string }> = [
  { value: 'vi', label: LANGUAGE_OPTIONS.vi.fullLabel },
  { value: 'en', label: LANGUAGE_OPTIONS.en.fullLabel },
];

export function LanguageSwitcher(): ReactElement {
  const { locale, setLocale } = useLocale();

  return (
    <Select<SupportedLocale>
      size="middle"
      value={locale}
      onChange={setLocale}
      popupMatchSelectWidth={false}
      className="min-w-[84px]"
      options={SELECT_OPTIONS}
      labelRender={({ value }) => {
        const item = LANGUAGE_OPTIONS[value as SupportedLocale];
        if (!item) return null;
        return (
          <span className="flex h-full items-center gap-1.5 leading-none">
            <img
              src={item.flagUrl}
              alt={item.shortLabel}
              className="block h-3.5 w-5 shrink-0 rounded-[2px] object-cover"
            />
            <span className="text-xs font-semibold leading-none">{item.shortLabel}</span>
          </span>
        );
      }}
      optionRender={(option) => {
        const item = LANGUAGE_OPTIONS[option.data.value as SupportedLocale];
        return (
          <span className="flex items-center gap-2 py-0.5 leading-none">
            <img
              src={item.flagUrl}
              alt={item.fullLabel}
              className="block h-4 w-5 shrink-0 rounded-[2px] object-cover"
            />
            <span className="text-sm font-medium leading-none">{item.fullLabel}</span>
          </span>
        );
      }}
    />
  );
}
