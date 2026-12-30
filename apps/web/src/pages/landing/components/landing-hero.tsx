import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Code2,
  ShieldCheck,
  Terminal,
  Zap,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Button, Col, Row, Tag } from '../../../components/ui';
import { ROUTES } from '../../../configs';
import type { LandingAuthAwareProps } from './landing-components.types';

const SAMPLE_SERVICES = [
  { name: 'Production API', method: 'GET', latency: '38ms', uptime: '99.99%' },
  { name: 'Storefront Web', method: 'GET', latency: '64ms', uptime: '99.97%' },
  { name: 'Webhook Worker', method: 'POST', latency: '29ms', uptime: '100%' },
];

export function LandingHero({ isAuthenticated }: LandingAuthAwareProps) {
  const { t } = useTranslation('landing');

  return (
    <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-surface to-layout py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Row gutter={[40, 36]} align="middle">
          <Col xs={24} lg={13}>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-primary shadow-sm">
              <Zap className="h-3.5 w-3.5" />
              <span>{t('hero.badge')}</span>
            </div>

            <h1 className="m-0 text-3xl font-extrabold leading-tight tracking-tight text-base sm:text-5xl sm:leading-[1.15]">
              {t('hero.title')}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-secondary sm:text-lg">
              {t('hero.subtitle')}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {isAuthenticated ? (
                <Link to={ROUTES.DASHBOARD}>
                  <Button
                    type="primary"
                    size="large"
                    icon={<ArrowRight className="h-4 w-4" />}
                  >
                    {t('hero.dashboardCta')}
                  </Button>
                </Link>
              ) : (
                <Link to={ROUTES.REGISTER}>
                  <Button
                    type="primary"
                    size="large"
                    icon={<ArrowRight className="h-4 w-4" />}
                  >
                    {t('hero.primaryCta')}
                  </Button>
                </Link>
              )}
              <a href="#sdk">
                <Button size="large" icon={<Code2 className="h-4 w-4" />}>
                  {t('hero.secondaryCta')}
                </Button>
              </a>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-xs font-medium text-secondary sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-success" />
                {t('hero.highlights.failOpen')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                {t('hero.highlights.multiTenant')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Terminal className="h-4 w-4 text-info" />
                {t('hero.highlights.selfHosted')}
              </span>
            </div>
          </Col>

          <Col xs={24} lg={11}>
            <div className="rounded-2xl border border-border bg-gradient-to-br from-auth-from to-auth-to p-6 text-inverse shadow-auth">
              <div className="flex items-center justify-between border-b border-inverse/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-2.5 w-2.5 rounded-full bg-success" />
                  <span className="text-sm font-semibold text-inverse">
                    {t('hero.preview.status')}
                  </span>
                </div>
                <Tag color="success">LIVE</Tag>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-inverse/10 bg-inverse/5 p-3.5">
                  <div className="text-xs text-muted">{t('hero.preview.uptime')}</div>
                  <div className="mt-1 text-2xl font-bold text-success">99.98%</div>
                </div>
                <div className="rounded-xl border border-inverse/10 bg-inverse/5 p-3.5">
                  <div className="text-xs text-muted">{t('hero.preview.latency')}</div>
                  <div className="mt-1 text-2xl font-bold text-inverse">42 ms</div>
                </div>
                <div className="rounded-xl border border-inverse/10 bg-inverse/5 p-3.5">
                  <div className="text-xs text-muted">{t('hero.preview.requests')}</div>
                  <div className="mt-1 text-2xl font-bold text-inverse">148.2K</div>
                </div>
                <div className="rounded-xl border border-inverse/10 bg-inverse/5 p-3.5">
                  <div className="text-xs text-muted">{t('hero.preview.incidents')}</div>
                  <div className="mt-1 text-2xl font-bold text-inverse">0</div>
                </div>
              </div>

              <div className="mt-5">
                <div className="mb-2.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted">
                  <Activity className="h-3.5 w-3.5 text-primary" />
                  <span>{t('hero.preview.recentTitle')}</span>
                </div>
                <div className="space-y-2">
                  {SAMPLE_SERVICES.map((service) => (
                    <div
                      key={service.name}
                      className="flex items-center justify-between rounded-lg border border-inverse/10 bg-inverse/5 px-3.5 py-2.5 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-success" />
                        <span className="font-medium text-inverse">{service.name}</span>
                      </div>
                      <div className="flex items-center gap-3 text-muted">
                        <span>{service.latency}</span>
                        <span className="font-semibold text-success">
                          {service.uptime}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Col>
        </Row>
      </div>
    </section>
  );
}
