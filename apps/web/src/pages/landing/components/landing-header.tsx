import { Activity, ArrowRight, LogIn } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { LanguageSwitcher } from '../../../components';
import { Button } from '../../../components/ui';
import { ROUTES } from '../../../configs';
import type { LandingAuthAwareProps } from './landing-components.types';

export function LandingHeader({ isAuthenticated }: LandingAuthAwareProps) {
  const { t } = useTranslation('landing');

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          to={ROUTES.HOME}
          className="flex items-center gap-2.5 text-base font-bold text-base no-underline"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-inverse shadow-sm">
            <Activity className="h-5 w-5" />
          </span>
          <span className="text-lg tracking-tight text-base">DevPulse</span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          <a
            href="#features"
            className="text-sm font-medium text-secondary transition-colors hover:text-primary no-underline"
          >
            {t('nav.features')}
          </a>
          <a
            href="#sdk"
            className="text-sm font-medium text-secondary transition-colors hover:text-primary no-underline"
          >
            {t('nav.sdk')}
          </a>
          <a
            href="#workflow"
            className="text-sm font-medium text-secondary transition-colors hover:text-primary no-underline"
          >
            {t('nav.workflow')}
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          <LanguageSwitcher />
          {isAuthenticated ? (
            <Link to={ROUTES.DASHBOARD}>
              <Button type="primary" icon={<ArrowRight className="h-4 w-4" />}>
                {t('nav.goToDashboard')}
              </Button>
            </Link>
          ) : (
            <>
              <Link to={ROUTES.LOGIN} className="hidden sm:inline-block">
                <Button icon={<LogIn className="h-4 w-4" />}>{t('nav.login')}</Button>
              </Link>
              <Link to={ROUTES.REGISTER}>
                <Button type="primary" icon={<ArrowRight className="h-4 w-4" />}>
                  {t('nav.getStarted')}
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
