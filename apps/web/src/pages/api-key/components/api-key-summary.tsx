import type { ReactElement } from 'react';
import { FolderKanban, KeyRound, ShieldCheck, ShieldOff } from 'lucide-react';
import { Col, Row } from '../../../components/ui';
import { SummaryCard } from '../../../components/summary-card';
import { useTranslation } from '../../../hooks';
import type { ApiKeySummaryCardsProps } from './api-key-components.types';

export function ApiKeySummaryCards({
  apiKeys,
  totalProjects,
}: ApiKeySummaryCardsProps): ReactElement {
  const { t } = useTranslation('apiKey');
  const activeCount = apiKeys.filter((item) => item.status === 'ACTIVE').length;
  const revokedCount = apiKeys.filter((item) => item.status === 'REVOKED').length;

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={12} lg={6}>
        <SummaryCard
          label={t('summary.totalKeys')}
          value={apiKeys.length}
          tone="primary"
          icon={<KeyRound size={20} />}
        />
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <SummaryCard
          label={t('summary.activeKeys')}
          value={activeCount}
          tone="success"
          icon={<ShieldCheck size={20} />}
        />
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <SummaryCard
          label={t('summary.revokedKeys')}
          value={revokedCount}
          tone="error"
          icon={<ShieldOff size={20} />}
        />
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <SummaryCard
          label={t('summary.totalProjects')}
          value={totalProjects}
          tone="info"
          icon={<FolderKanban size={20} />}
        />
      </Col>
    </Row>
  );
}
