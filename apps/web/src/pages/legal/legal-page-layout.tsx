import { ArrowLeft, ArrowUp, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BackTopButton, Button, Card } from '../../components/ui';
import { ROUTES } from '../../configs';
import { useAuth, useTranslation } from '../../hooks';
import { LandingFooter, LandingHeader } from '../landing/components';
import type { LegalPageLayoutProps } from './legal.types';

export function LegalPageLayout({ title, subtitle, sections }: LegalPageLayoutProps) {
  const { isAuthenticated } = useAuth();
  const { t } = useTranslation('landing');

  return (
    <div className="flex min-h-screen flex-col bg-layout text-base">
      <LandingHeader isAuthenticated={isAuthenticated} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 sm:py-16">
        <div className="mb-6">
          <Link to={ROUTES.HOME}>
            <Button type="text" icon={<ArrowLeft size={15} />} className="!px-0">
              {t('legal.backHome')}
            </Button>
          </Link>
        </div>

        <Card className="!rounded-2xl border border-solid border-border bg-surface shadow-sm">
          <div className="border-0 border-b border-solid border-border pb-6">
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <ShieldCheck size={14} />
              <span>{t('legal.lastUpdated')}</span>
            </div>
            <h1 className="m-0 text-2xl font-bold tracking-tight text-base sm:text-3xl">
              {title}
            </h1>
            <p className="mt-2 mb-0 text-sm text-secondary sm:text-base">{subtitle}</p>
          </div>

          <div className="mt-6 space-y-6">
            {sections.map((section) => (
              <section key={section.title}>
                <h2 className="m-0 text-base font-semibold text-base sm:text-lg">
                  {section.title}
                </h2>
                <p className="mt-2 mb-0 text-sm leading-relaxed text-secondary">
                  {section.body}
                </p>
              </section>
            ))}
          </div>
        </Card>
      </main>

      <LandingFooter />
      <BackTopButton type="primary" visibilityHeight={300} icon={<ArrowUp size={16} />} />
    </div>
  );
}
