import { useTranslation } from '../../hooks';
import { LegalPageLayout } from './legal-page-layout';

const TERMS_SECTION_KEYS = [
  'scope',
  'account',
  'acceptableUse',
  'liability',
  'contact',
] as const;

export function TermsPage() {
  const { t } = useTranslation('landing');

  const sections = TERMS_SECTION_KEYS.map((key) => ({
    title: t(`legal.terms.sections.${key}.title`),
    body: t(`legal.terms.sections.${key}.body`),
  }));

  return (
    <LegalPageLayout
      title={t('legal.terms.title')}
      subtitle={t('legal.terms.subtitle')}
      sections={sections}
    />
  );
}
