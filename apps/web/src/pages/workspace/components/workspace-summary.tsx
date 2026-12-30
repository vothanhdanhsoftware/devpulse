import { useMemo, type ReactElement } from 'react';
import { Shield, UserCheck, Users } from 'lucide-react';
import { SummaryCard } from '../../../components/summary-card';
import { Col, Row } from '../../../components/ui';
import { useTranslation } from '../../../hooks';
import type { WorkspaceSummaryCardsProps } from './workspace-components.types';

export function WorkspaceSummaryCards({
  members,
  callerRole,
}: WorkspaceSummaryCardsProps): ReactElement {
  const { t } = useTranslation('workspace');

  const adminCount = useMemo(
    () => members.filter((item) => item.role === 'OWNER' || item.role === 'ADMIN').length,
    [members],
  );

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={8}>
        <SummaryCard
          label={t('members.summary.totalMembers')}
          value={members.length}
          tone="primary"
          icon={<Users size={20} />}
        />
      </Col>
      <Col xs={24} sm={8}>
        <SummaryCard
          label={t('members.summary.admins')}
          value={adminCount}
          tone="info"
          icon={<Shield size={20} />}
        />
      </Col>
      <Col xs={24} sm={8}>
        <SummaryCard
          label={t('members.summary.yourRole')}
          value={callerRole}
          tone="success"
          icon={<UserCheck size={20} />}
        />
      </Col>
    </Row>
  );
}
