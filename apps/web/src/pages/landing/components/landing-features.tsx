import { Activity, BellRing, Bug, Radio } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, Col, Row } from '../../../components/ui';

export function LandingFeatures() {
  const { t } = useTranslation('landing');

  const features = [
    {
      key: 'uptime',
      icon: <Radio className="h-5 w-5 text-success" />,
      badgeClass: 'bg-success/10',
    },
    {
      key: 'alerts',
      icon: <BellRing className="h-5 w-5 text-warning" />,
      badgeClass: 'bg-warning/10',
    },
    {
      key: 'telemetry',
      icon: <Activity className="h-5 w-5 text-primary" />,
      badgeClass: 'bg-primary/10',
    },
    {
      key: 'errors',
      icon: <Bug className="h-5 w-5 text-error" />,
      badgeClass: 'bg-error/10',
    },
  ] as const;

  return (
    <section id="features" className="bg-layout py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <div className="text-xs font-bold uppercase tracking-widest text-primary">
            {t('features.eyebrow')}
          </div>
          <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-base sm:text-4xl">
            {t('features.title')}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-secondary sm:text-base">
            {t('features.subtitle')}
          </p>
        </div>

        <Row gutter={[20, 20]} className="mt-12">
          {features.map((item) => (
            <Col xs={24} md={12} key={item.key}>
              <Card className="h-full border-border bg-surface shadow-sm transition-shadow hover:shadow-md">
                <div
                  className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${item.badgeClass}`}
                >
                  {item.icon}
                </div>
                <h3 className="m-0 text-lg font-semibold text-base">
                  {t(`features.items.${item.key}.title`)}
                </h3>
                <p className="mt-2 mb-0 text-sm leading-relaxed text-secondary">
                  {t(`features.items.${item.key}.description`)}
                </p>
              </Card>
            </Col>
          ))}
        </Row>
      </div>
    </section>
  );
}
