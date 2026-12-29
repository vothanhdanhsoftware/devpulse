import { Globe } from 'lucide-react';
import type { SupportedLocale } from '@devpulse/shared-types';
import { useLocale } from '../hooks';
import { Segmented, Space } from './ui';

export function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();

  return (
    <Space size={6}>
      <Globe size={15} className="text-subtle" />
      <Segmented<SupportedLocale>
        size="small"
        value={locale}
        onChange={setLocale}
        options={[
          { label: 'VI', value: 'vi' },
          { label: 'EN', value: 'en' },
        ]}
      />
    </Space>
  );
}
