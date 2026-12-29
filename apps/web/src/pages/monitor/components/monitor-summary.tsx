import type { ReactElement } from 'react';
import { Activity, AlertTriangle, CheckCircle2, PauseCircle } from 'lucide-react';
import { SummaryCard } from '../../../components/summary-card';
import { Col, Row } from '../../../components/ui';
import { useTranslation } from '../../../hooks';
import type { MonitorSummaryCardsProps } from './monitor-components.types';

export function MonitorSummaryCards({
  monitors,
}: MonitorSummaryCardsProps): ReactElement {
  const { t } = useTranslation('monitor');

  const upCount = monitors.filter((item) => item.status === 'UP').length;
  const downCount = monitors.filter(
    (item) => item.status === 'DOWN' || item.status === 'DEGRADED',
  ).length;
  const pausedOrPendingCount = monitors.filter(
    (item) => item.status === 'PAUSED' || item.status === 'PENDING',
  ).length;

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={12} lg={6}>
        <SummaryCard
          label={t('summary.totalMonitors')}
          value={monitors.length}
          tone="primary"
          icon={<Activity size={20} />}
        />
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <SummaryCard
          label={t('summary.upMonitors')}
          value={upCount}
          tone="success"
          icon={<CheckCircle2 size={20} />}
        />
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <SummaryCard
          label={t('summary.downMonitors')}
          value={downCount}
          tone="error"
          icon={<AlertTriangle size={20} />}
        />
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <SummaryCard
          label={t('summary.pausedMonitors')}
          value={pausedOrPendingCount}
          tone="warning"
          icon={<PauseCircle size={20} />}
        />
      </Col>
    </Row>
  );
}
