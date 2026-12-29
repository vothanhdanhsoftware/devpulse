import { Link } from 'react-router-dom';
import { Users } from 'lucide-react';
import { DEFAULT_ENVIRONMENTS } from '@devpulse/shared-constants';
import { Button, Card, Col, Row, Space, Statistic, Tag, Text } from '../../components/ui';
import { ROUTES, TAG_COLORS } from '../../configs';
import { useAuth, useTranslation } from '../../hooks';

export function OverviewPage() {
  const { currentWorkspace, user } = useAuth();
  const { t } = useTranslation('dashboard');

  return (
    <Space direction="vertical" size={16} className="w-full">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Text type="secondary">
              {t('header.greeting', { name: user?.fullName ?? '' })}
            </Text>
            <div className="mt-0.5 text-lg font-semibold">
              {t('header.currentWorkspace')}: {currentWorkspace?.name ?? '—'}{' '}
              {currentWorkspace && (
                <Tag color={TAG_COLORS.role[currentWorkspace.role]} className="!ml-1.5">
                  {currentWorkspace.role}
                </Tag>
              )}
            </div>
          </div>

          <Link to={ROUTES.WORKSPACE_MEMBERS}>
            <Button icon={<Users size={16} />}>{t('header.manageMembersButton')}</Button>
          </Link>
        </div>
      </Card>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title={t('stats.activeMonitors')} value={0} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title={t('stats.overallUptime')}
              value={100}
              suffix="%"
              precision={2}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title={t('stats.openIncidents')} value={0} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title={t('stats.avgResponseTime')} value={0} suffix="ms" />
          </Card>
        </Col>
      </Row>

      <Card title={t('onboarding.defaultEnvsTitle')}>
        <Space wrap>
          {DEFAULT_ENVIRONMENTS.map((env) => (
            <Tag key={env.slug} color={TAG_COLORS.environment}>
              {env.name} ({env.type})
            </Tag>
          ))}
        </Space>
        <div className="mt-3">
          <Text type="secondary">{t('onboarding.roadmapNote')}</Text>
        </div>
      </Card>
    </Space>
  );
}
