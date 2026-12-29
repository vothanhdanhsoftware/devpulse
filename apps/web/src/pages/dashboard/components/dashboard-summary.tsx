import type { ReactElement } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Gauge } from 'lucide-react';
import { SummaryCard } from '../../../components/summary-card';
import { Col, Row } from '../../../components/ui';
import { useTranslation } from '../../../hooks';
import type { DashboardSummaryCardsProps } from './dashboard-components.types';

export function DashboardSummaryCards({
  overview,
}: DashboardSummaryCardsProps): ReactElement {
  const { t } = useTranslation('dashboard');
  const openIncidents = overview?.openIncidents ?? 0;

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={12} lg={6}>
        <SummaryCard
          label={t('stats.activeMonitors')}
          value={overview?.activeMonitors ?? 0}
          tone="primary"
          icon={<Activity size={20} />}
        />
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <SummaryCard
          label={t('stats.overallUptime')}
          value={`${(overview?.overallUptime24h ?? 100).toFixed(2)}%`}
          tone="success"
          icon={<CheckCircle2 size={20} />}
        />
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <SummaryCard
          label={t('stats.openIncidents')}
          value={openIncidents}
          tone={openIncidents > 0 ? 'error' : 'warning'}
          icon={<AlertTriangle size={20} />}
        />
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <SummaryCard
          label={t('stats.avgResponseTime')}
          value={`${overview?.avgResponseTimeMs ?? 0} ms`}
          tone="info"
          icon={<Gauge size={20} />}
        />
      </Col>
    </Row>
  );
}
