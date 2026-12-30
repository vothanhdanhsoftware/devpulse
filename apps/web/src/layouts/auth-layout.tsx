import { Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LanguageSwitcher } from '../components/language-switcher';
import { Card, Text, Title } from '../components/ui';
import { ROUTES } from '../configs';
import { useTranslation } from '../hooks';
import type { AuthLayoutProps } from './auth-layout.types';

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  const { t } = useTranslation('landing');
  const year = new Date().getFullYear();

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-auth-from to-auth-to p-6">
      <div className="absolute right-6 top-5">
        <LanguageSwitcher />
      </div>

      <Link
        to={ROUTES.HOME}
        className="mb-6 flex items-center gap-2.5 text-inverse no-underline"
      >
        <Activity size={28} className="text-brand-accent" />
        <span className="text-2xl font-bold tracking-tight">DevPulse</span>
      </Link>

      <Card className="w-full max-w-[420px] rounded-xl shadow-auth">
        <div className="mb-6">
          <Title level={3} className="!m-0">
            {title}
          </Title>
          <Text type="secondary">{subtitle}</Text>
        </div>

        {children}
      </Card>

      <footer className="mt-6 flex flex-col items-center gap-1.5 text-center text-xs text-muted">
        <div className="flex items-center gap-3">
          <Link
            to={ROUTES.TERMS}
            className="text-muted transition-colors hover:text-inverse no-underline"
          >
            {t('footer.terms')}
          </Link>
          <span>·</span>
          <Link
            to={ROUTES.PRIVACY}
            className="text-muted transition-colors hover:text-inverse no-underline"
          >
            {t('footer.privacy')}
          </Link>
        </div>
        <div>{t('footer.copyright', { year })}</div>
      </footer>
    </div>
  );
}
