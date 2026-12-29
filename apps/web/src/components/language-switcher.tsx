import { Segmented, Space } from 'antd';
import { Globe } from 'lucide-react';
import type { SupportedLocale } from '@devpulse/shared-types';
import { useLocale } from '../lib/locale-context';

export function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();

  return (
    <Space size={6}>
      <Globe size={15} color="#64748b" />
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
