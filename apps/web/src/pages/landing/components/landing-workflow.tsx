import { ArrowRight, KeyRound, LineChart, Radar } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Button, Col, Row } from '../../../components/ui';
import { ROUTES } from '../../../configs';
import type { LandingAuthAwareProps } from './landing-components.types';

export function LandingWorkflow({ isAuthenticated }: LandingAuthAwareProps) {
  const { t } = useTranslation('landing');

  const steps = [
    {
      num: '01',
      key: 'one',
      icon: <KeyRound className="h-5 w-5 text-primary" />,
    },
    {
      num: '02',
      key: 'two',
      icon: <Radar className="h-5 w-5 text-primary" />,
    },
    {
      num: '03',
      key: 'three',
      icon: <LineChart className="h-5 w-5 text-primary" />,
    },
  ] as const;

  return (
    <section id="workflow" className="bg-layout py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <div className="text-xs font-bold uppercase tracking-widest text-primary">
            {t('workflow.eyebrow')}
          </div>
          <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-base sm:text-4xl">
            {t('workflow.title')}
          </h2>
        </div>

        <Row gutter={[20, 20]} className="mt-12">
          {steps.map((step) => (
            <Col xs={24} md={8} key={step.key}>
              <div className="h-full rounded-2xl border border-border bg-surface p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                    {step.icon}
                  </span>
                  <span className="font-mono text-2xl font-bold text-muted/60">
                    {step.num}
                  </span>
                </div>
                <h3 className="mt-5 mb-2 text-lg font-semibold text-base">
                  {t(`workflow.steps.${step.key}.title`)}
                </h3>
                <p className="m-0 text-sm leading-relaxed text-secondary">
                  {t(`workflow.steps.${step.key}.description`)}
                </p>
              </div>
            </Col>
          ))}
        </Row>

        <div className="mt-16 rounded-2xl bg-gradient-to-r from-auth-from to-auth-to p-8 text-center text-inverse shadow-auth sm:p-12">
          <h2 className="m-0 text-2xl font-bold tracking-tight text-inverse sm:text-3xl">
            {t('cta.title')}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted sm:text-base">
            {t('cta.subtitle')}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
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
              <>
                <Link to={ROUTES.REGISTER}>
                  <Button
                    type="primary"
                    size="large"
                    icon={<ArrowRight className="h-4 w-4" />}
                  >
                    {t('cta.primary')}
                  </Button>
                </Link>
                <Link to={ROUTES.LOGIN}>
                  <Button size="large">{t('cta.secondary')}</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
