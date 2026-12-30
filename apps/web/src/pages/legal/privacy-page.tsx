import { useTranslation } from '../../hooks';
import { LegalPageLayout } from './legal-page-layout';

const PRIVACY_SECTION_KEYS = [
  'collection',
  'security',
  'thirdParty',
  'rights',
  'contact',
] as const;

export function PrivacyPage() {
  const { t } = useTranslation('landing');

  const sections = PRIVACY_SECTION_KEYS.map((key) => ({
    title: t(`legal.privacy.sections.${key}.title`),
    body: t(`legal.privacy.sections.${key}.body`),
  }));

  return (
    <LegalPageLayout
      title={t('legal.privacy.title')}
      subtitle={t('legal.privacy.subtitle')}
      sections={sections}
    />
  );
}
