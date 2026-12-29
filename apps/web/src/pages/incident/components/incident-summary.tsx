import type { ReactElement } from 'react';
import { AlertTriangle, CheckCircle2, Clock, ShieldAlert } from 'lucide-react';
import { SummaryCard } from '../../../components/summary-card';
import { Col, Row } from '../../../components/ui';
import { useTranslation } from '../../../hooks';
import type { IncidentSummaryCardsProps } from './incident-components.types';

export function IncidentSummaryCards({
  incidents,
}: IncidentSummaryCardsProps): ReactElement {
  const { t } = useTranslation('incident');

  const openCount = incidents.filter((item) => item.status === 'OPEN').length;
  const acknowledgedCount = incidents.filter(
    (item) => item.status === 'ACKNOWLEDGED',
  ).length;
  const resolvedCount = incidents.filter((item) => item.status === 'RESOLVED').length;

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={12} lg={6}>
        <SummaryCard
          label={t('summary.totalIncidents')}
          value={incidents.length}
          tone="primary"
          icon={<ShieldAlert size={20} />}
        />
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <SummaryCard
          label={t('summary.openIncidents')}
          value={openCount}
          tone="error"
          icon={<AlertTriangle size={20} />}
        />
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <SummaryCard
          label={t('summary.acknowledgedIncidents')}
          value={acknowledgedCount}
          tone="warning"
          icon={<Clock size={20} />}
        />
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <SummaryCard
          label={t('summary.resolvedIncidents')}
          value={resolvedCount}
          tone="success"
          icon={<CheckCircle2 size={20} />}
        />
      </Col>
    </Row>
  );
}
