import type { ReactElement } from 'react';
import { Link } from 'react-router-dom';
import { FolderKanban, Server, Users } from 'lucide-react';
import { DEFAULT_ENVIRONMENTS } from '@devpulse/shared-constants';
import { Button, Card, Space, Tag, Text, Title } from '../../components/ui';
import { ROUTES, TAG_COLORS } from '../../configs';
import { useAuth, useDashboardOverviewQuery, useTranslation } from '../../hooks';
import {
  DashboardCharts,
  DashboardRecentIncidents,
  DashboardSummaryCards,
} from './components';

export function OverviewPage(): ReactElement {
  const { currentWorkspace, user } = useAuth();
  const { t } = useTranslation('dashboard');

  const overviewQuery = useDashboardOverviewQuery(currentWorkspace?.id);
  const overview = overviewQuery.data;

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
            <Button icon={<FolderKanban size={16} />}>
              {t('header.viewProjectsButton')}
            </Button>
          </Link>
          <Link to={ROUTES.MONITORS}>
            <Button type="primary" icon={<Server size={16} />}>
              {t('header.viewMonitorsButton')}
            </Button>
          </Link>
        </Space>
      </div>

      <DashboardSummaryCards overview={overview} />

      <DashboardCharts overview={overview} />

      <DashboardRecentIncidents
        incidents={overview?.recentIncidents ?? []}
        loading={overviewQuery.isLoading}
      />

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
