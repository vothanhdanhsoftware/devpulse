import { Activity, ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Col, Row } from '../../../components/ui';
import { ENV, ROUTES } from '../../../configs';

export function LandingFooter() {
  const { t } = useTranslation('landing');
  const year = new Date().getFullYear();

  return (
    <footer className="bg-surface pt-14 pb-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Row gutter={[32, 32]}>
          <Col xs={24} md={10}>
            <Link
              to={ROUTES.HOME}
              className="inline-flex items-center gap-2.5 text-base font-bold text-base no-underline"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-inverse shadow-sm">
                <Activity className="h-4 w-4" />
              </span>
              <span className="text-lg tracking-tight text-base">DevPulse</span>
              <span className="rounded-md bg-layout px-1.5 py-0.5 font-mono text-[11px] font-medium text-muted">
                v{ENV.APP_VERSION}
              </span>
            </Link>
            <p className="mt-3 mb-0 max-w-sm text-sm leading-relaxed text-secondary">
              {t('footer.tagline')}
            </p>
          </Col>

          <Col xs={12} md={7}>
            <div className="text-xs font-bold uppercase tracking-wider text-base">
              {t('footer.productHeading')}
            </div>
            <ul className="mt-3.5 list-none space-y-2.5 p-0 text-sm">
              <li>
                <a
                  href="/#showcase"
                  className="text-secondary transition-colors hover:text-primary no-underline"
                >
                  {t('nav.showcase')}
                </a>
              </li>
              <li>
                <a
                  href="/#features"
                  className="text-secondary transition-colors hover:text-primary no-underline"
                >
                  {t('nav.features')}
                </a>
              </li>
              <li>
                <a
                  href="/#sdk"
                  className="text-secondary transition-colors hover:text-primary no-underline"
                >
                  {t('nav.sdk')}
                </a>
              </li>
              <li>
                <a
                  href="/#workflow"
                  className="text-secondary transition-colors hover:text-primary no-underline"
                >
                  {t('nav.workflow')}
                </a>
              </li>
            </ul>
          </Col>

          <Col xs={12} md={7}>
            <div className="text-xs font-bold uppercase tracking-wider text-base">
              {t('footer.legalHeading')}
            </div>
            <ul className="mt-3.5 list-none space-y-2.5 p-0 text-sm">
              <li>
                <Link
                  to={ROUTES.TERMS}
                  className="text-secondary transition-colors hover:text-primary no-underline"
                >
                  {t('footer.terms')}
                </Link>
              </li>
              <li>
                <Link
                  to={ROUTES.PRIVACY}
                  className="text-secondary transition-colors hover:text-primary no-underline"
                >
                  {t('footer.privacy')}
                </Link>
              </li>
              <li>
                <a
                  href="https://www.npmjs.com/package/@vothanhdanhsoftware/nestjs-sdk"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-secondary transition-colors hover:text-primary no-underline"
                >
                  <span>{t('footer.npmPackage')}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-muted" />
                </a>
              </li>
            </ul>
          </Col>
        </Row>

        <div className="mt-6 border-0 pt-4 text-center text-xs text-muted">
          {t('footer.copyright', { year })}
        </div>
      </div>
    </footer>
  );
}
