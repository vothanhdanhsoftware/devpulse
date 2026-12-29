import type { ReactElement } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  FolderKanban,
  Gauge,
  Users,
} from 'lucide-react';
import { DEFAULT_ENVIRONMENTS } from '@devpulse/shared-constants';
import { SummaryCard } from '../../components/summary-card';
import { Button, Card, Col, Row, Space, Tag, Text, Title } from '../../components/ui';
import { ROUTES, TAG_COLORS } from '../../configs';
import { useAuth, useTranslation } from '../../hooks';

export function OverviewPage(): ReactElement {
  const { currentWorkspace, user } = useAuth();
  const { t } = useTranslation('dashboard');

  return (
    <Space direction="vertical" size={20} className="w-full">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Text type="secondary" className="text-sm">
            {t('header.greeting', { name: user?.fullName ?? '' })}
          </Text>
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <Title level={4} className="!m-0">
              {currentWorkspace?.name ?? '—'}
            </Title>
            {currentWorkspace && (
              <Tag color={TAG_COLORS.role[currentWorkspace.role]} className="!m-0">
                {currentWorkspace.role}
              </Tag>
            )}
          </div>
        </div>

        <Space wrap>
          <Link to={ROUTES.WORKSPACE_MEMBERS}>
            <Button icon={<Users size={16} />}>{t('header.manageMembersButton')}</Button>
          </Link>
          <Link to={ROUTES.PROJECTS}>
            <Button type="primary" icon={<FolderKanban size={16} />}>
              {t('header.viewProjectsButton')}
            </Button>
          </Link>
        </Space>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <SummaryCard
            label={t('stats.activeMonitors')}
            value={0}
            tone="primary"
            icon={<Activity size={20} />}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <SummaryCard
            label={t('stats.overallUptime')}
            value="100.00%"
            tone="success"
            icon={<CheckCircle2 size={20} />}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <SummaryCard
            label={t('stats.openIncidents')}
            value={0}
            tone="warning"
            icon={<AlertTriangle size={20} />}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <SummaryCard
            label={t('stats.avgResponseTime')}
            value="0 ms"
            tone="info"
            icon={<Gauge size={20} />}
          />
        </Col>
      </Row>

      <Card
        title={t('onboarding.defaultEnvsTitle')}
        className="!rounded-xl border border-solid border-border"
      >
        <Space wrap>
          {DEFAULT_ENVIRONMENTS.map((env) => (
            <Tag key={env.slug} color={TAG_COLORS.environmentType[env.type]}>
              {env.name} ({env.type})
            </Tag>
          ))}
        </Space>
        <div className="mt-3">
          <Text type="secondary" className="text-sm">
            {t('onboarding.roadmapNote')}
          </Text>
        </div>
      </Card>
    </Space>
  );
}
