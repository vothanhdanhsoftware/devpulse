import type { ReactElement } from 'react';
import { FolderKanban, KeyRound, Layers } from 'lucide-react';
import { Col, Row } from '../../../components/ui';
import { SummaryCard } from '../../../components/summary-card';
import { useTranslation } from '../../../hooks';
import type { ProjectSummaryCardsProps } from './project-components.types';

export function ProjectSummaryCards({
  projects,
}: ProjectSummaryCardsProps): ReactElement {
  const { t } = useTranslation('project');
  const totalEnvironments = projects.reduce(
    (sum, item) => sum + item.environmentCount,
    0,
  );
  const totalApiKeys = projects.reduce((sum, item) => sum + item.apiKeyCount, 0);

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={8}>
        <SummaryCard
          label={t('summary.totalProjects')}
          value={projects.length}
          tone="primary"
          icon={<FolderKanban size={20} />}
        />
      </Col>
      <Col xs={24} sm={8}>
        <SummaryCard
          label={t('summary.totalEnvironments')}
          value={totalEnvironments}
          tone="info"
          icon={<Layers size={20} />}
        />
      </Col>
      <Col xs={24} sm={8}>
        <SummaryCard
          label={t('summary.totalApiKeys')}
          value={totalApiKeys}
          tone="warning"
          icon={<KeyRound size={20} />}
        />
      </Col>
    </Row>
  );
}
