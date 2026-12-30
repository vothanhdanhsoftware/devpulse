import { Activity, ArrowRight, LogIn, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { LanguageSwitcher } from '../../../components';
import { Button } from '../../../components/ui';
import { ROUTES } from '../../../configs';
import type { LandingAuthAwareProps } from './landing-components.types';

export function LandingHeader({ isAuthenticated }: LandingAuthAwareProps) {
  const { t } = useTranslation('landing');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: '/#showcase', label: t('nav.showcase') },
    { href: '/#features', label: t('nav.features') },
    { href: '/#sdk', label: t('nav.sdk') },
    { href: '/#workflow', label: t('nav.workflow') },
  ];

  return (
    <header className="sticky top-0 z-40 bg-surface/95 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link
          to={ROUTES.HOME}
          onClick={() => setMobileMenuOpen(false)}
          className="flex shrink-0 items-center gap-2 font-bold text-base no-underline"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-inverse shadow-sm sm:h-9 sm:w-9">
            <Activity className="h-4 w-4 sm:h-5 sm:w-5" />
          </span>
          <span className="text-base tracking-tight text-base sm:text-lg">DevPulse</span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-secondary transition-colors hover:text-primary no-underline"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />

          <div className="hidden items-center gap-2 sm:flex">
            {isAuthenticated ? (
              <Link to={ROUTES.DASHBOARD}>
                <Button type="primary" icon={<ArrowRight className="h-4 w-4" />}>
                  {t('nav.goToDashboard')}
                </Button>
              </Link>
            ) : (
              <>
                <Link to={ROUTES.LOGIN}>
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

          <div className="md:hidden">
            <Button
              type="text"
              aria-label="Toggle menu"
              className="!flex !items-center !justify-center"
              icon={
                mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />
              }
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            />
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="bg-surface px-4 pb-4 pt-2 shadow-md md:hidden">
          <nav className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-base transition-colors hover:bg-layout hover:text-primary no-underline"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mt-3 flex flex-col gap-2 pt-2 sm:hidden">
            {isAuthenticated ? (
              <Link to={ROUTES.DASHBOARD} onClick={() => setMobileMenuOpen(false)}>
                <Button type="primary" block icon={<ArrowRight className="h-4 w-4" />}>
                  {t('nav.goToDashboard')}
                </Button>
              </Link>
            ) : (
              <>
                <Link to={ROUTES.REGISTER} onClick={() => setMobileMenuOpen(false)}>
                  <Button type="primary" block icon={<ArrowRight className="h-4 w-4" />}>
                    {t('nav.getStarted')}
                  </Button>
                </Link>
                <Link to={ROUTES.LOGIN} onClick={() => setMobileMenuOpen(false)}>
                  <Button block icon={<LogIn className="h-4 w-4" />}>
                    {t('nav.login')}
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
