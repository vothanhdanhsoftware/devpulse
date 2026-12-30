import type { ReactElement } from 'react';
import { Activity, AlertOctagon, Bug, Gauge } from 'lucide-react';
import { SummaryCard } from '../../../components/summary-card';
import { Col, Row } from '../../../components/ui';
import { useTranslation } from '../../../hooks';
import type { TelemetrySummaryCardsProps } from './telemetry-components.types';

export function TelemetrySummaryCards({
  overview,
}: TelemetrySummaryCardsProps): ReactElement {
  const { t } = useTranslation('telemetry');
  const openErrors = overview?.openErrorGroups ?? 0;
  const errorRate = overview?.errorRatePct ?? 0;

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={12} lg={6}>
        <SummaryCard
          label={t('summary.totalRequests')}
          value={overview?.totalRequests24h ?? 0}
          tone="primary"
          icon={<Activity size={20} />}
        />
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <SummaryCard
          label={t('summary.errorRate')}
          value={`${errorRate.toFixed(2)}%`}
          tone={errorRate > 0 ? 'error' : 'success'}
          icon={<AlertOctagon size={20} />}
        />
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <SummaryCard
          label={t('summary.avgLatency')}
          value={`${overview?.avgDurationMs ?? 0} ms`}
          tone="info"
          icon={<Gauge size={20} />}
        />
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <SummaryCard
          label={t('summary.openErrors')}
          value={openErrors}
          tone={openErrors > 0 ? 'warning' : 'success'}
          icon={<Bug size={20} />}
        />
      </Col>
    </Row>
  );
}
