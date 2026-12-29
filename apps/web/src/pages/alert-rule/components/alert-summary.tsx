import type { ReactElement } from 'react';
import { Bell, CheckCircle2, Radio, Send } from 'lucide-react';
import { SummaryCard } from '../../../components/summary-card';
import { Col, Row } from '../../../components/ui';
import { useTranslation } from '../../../hooks';
import type { AlertSummaryCardsProps } from './alert-components.types';

export function AlertSummaryCards({
  rules,
  channels,
}: AlertSummaryCardsProps): ReactElement {
  const { t } = useTranslation('alert');

  const activeRules = rules.filter((item) => item.isActive).length;
  const telegramCount = channels.filter((item) => item.type === 'TELEGRAM').length;

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={12} lg={6}>
        <SummaryCard
          label={t('summary.totalRules')}
          value={rules.length}
          tone="primary"
          icon={<Bell size={20} />}
        />
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <SummaryCard
          label={t('summary.activeRules')}
          value={activeRules}
          tone="success"
          icon={<CheckCircle2 size={20} />}
        />
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <SummaryCard
          label={t('summary.totalChannels')}
          value={channels.length}
          tone="info"
          icon={<Radio size={20} />}
        />
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <SummaryCard
          label={t('summary.telegramChannels')}
          value={telegramCount}
          tone="warning"
          icon={<Send size={20} />}
        />
      </Col>
    </Row>
  );
}
