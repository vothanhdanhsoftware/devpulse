import { useMemo, type ReactElement } from 'react';
import { Link } from 'react-router-dom';
import type { EChartsCoreOption } from 'echarts/core';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FolderKanban,
  Gauge,
  Server,
  Users,
} from 'lucide-react';
import { DEFAULT_ENVIRONMENTS } from '@devpulse/shared-constants';
import type { IncidentItem } from '@devpulse/shared-types';
import { formatDurationSeconds } from '@devpulse/shared-utils';
import { EChart } from '../../components/echart';
import { SummaryCard } from '../../components/summary-card';
import {
  Button,
  Card,
  Col,
  Empty,
  EMPTY_IMAGE_SIMPLE,
  Row,
  Space,
  Table,
  Tag,
  Text,
  Title,
  type TableColumnsType,
} from '../../components/ui';
import { COLORS, ROUTES, TAG_COLORS } from '../../configs';
import {
  useAuth,
  useDashboardOverviewQuery,
  useLocale,
  useTranslation,
} from '../../hooks';

export function OverviewPage(): ReactElement {
  const { currentWorkspace, user } = useAuth();
  const { locale } = useLocale();
  const { t } = useTranslation(['dashboard', 'incident', 'monitor']);

  const overviewQuery = useDashboardOverviewQuery(currentWorkspace?.id);
  const overview = overviewQuery.data;

  const hourlyMetrics = useMemo(
    () => overview?.hourlyMetrics ?? [],
    [overview?.hourlyMetrics],
  );

  const trendOption = useMemo<EChartsCoreOption>(() => {
    const labels = hourlyMetrics.map((item) =>
      new Date(item.hour).toLocaleTimeString(locale === 'en' ? 'en-US' : 'vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    );

    return {
      tooltip: {
        trigger: 'axis',
      },
      legend: {
        bottom: 0,
        textStyle: { color: COLORS.text.secondary, fontSize: 12 },
      },
      grid: {
        top: 16,
        left: 44,
        right: 48,
        bottom: 40,
      },
      xAxis: {
        type: 'category',
        data: labels,
        axisLine: { lineStyle: { color: COLORS.border } },
        axisLabel: { color: COLORS.text.subtle, fontSize: 11 },
      },
      yAxis: [
        {
          type: 'value',
          name: 'ms',
          nameTextStyle: { color: COLORS.text.subtle, fontSize: 11 },
          splitLine: { lineStyle: { color: COLORS.border, type: 'dashed' } },
          axisLabel: { color: COLORS.text.subtle, fontSize: 11 },
        },
        {
          type: 'value',
          min: 0,
          max: 100,
          name: '%',
          nameTextStyle: { color: COLORS.text.subtle, fontSize: 11 },
          splitLine: { show: false },
          axisLabel: { color: COLORS.text.subtle, fontSize: 11, formatter: '{value}%' },
        },
      ],
      series: [
        {
          name: t('charts.latencySeries'),
          type: 'line',
          smooth: true,
          yAxisIndex: 0,
          data: hourlyMetrics.map((item) => item.avgResponseTimeMs),
          itemStyle: { color: COLORS.primary },
          lineStyle: { width: 2.5, color: COLORS.primary },
          areaStyle: { color: COLORS.primary, opacity: 0.12 },
        },
        {
          name: t('charts.uptimeSeries'),
          type: 'line',
          smooth: true,
          yAxisIndex: 1,
          data: hourlyMetrics.map((item) => item.uptimePct),
          itemStyle: { color: COLORS.success },
          lineStyle: { width: 2, color: COLORS.success },
        },
      ],
    };
  }, [hourlyMetrics, locale, t]);

  const statusBreakdownOption = useMemo<EChartsCoreOption>(() => {
    const up = overview?.upMonitors ?? 0;
    const down = overview?.downMonitors ?? 0;
    const degraded = overview?.degradedMonitors ?? 0;
    const paused = overview?.pausedMonitors ?? 0;
    const pending = Math.max(
      0,
      (overview?.totalMonitors ?? 0) - up - down - degraded - paused,
    );

    const data = [
      { value: up, name: t('monitor:status.UP'), itemStyle: { color: COLORS.success } },
      {
        value: down,
        name: t('monitor:status.DOWN'),
        itemStyle: { color: COLORS.error },
      },
      {
        value: degraded,
        name: t('monitor:status.DEGRADED'),
        itemStyle: { color: COLORS.warning },
      },
      {
        value: paused,
        name: t('monitor:status.PAUSED'),
        itemStyle: { color: COLORS.text.muted },
      },
      {
        value: pending,
        name: t('charts.pending'),
        itemStyle: { color: COLORS.info },
      },
    ].filter((item) => item.value > 0);

    return {
      tooltip: {
        trigger: 'item',
        formatter: '{b}: {c} ({d}%)',
      },
      legend: {
        bottom: 0,
        textStyle: { color: COLORS.text.secondary, fontSize: 12 },
      },
      series: [
        {
          type: 'pie',
          radius: ['52%', '76%'],
          center: ['50%', '44%'],
          avoidLabelOverlap: true,
          itemStyle: {
            borderRadius: 6,
            borderColor: COLORS.background.container,
            borderWidth: 2,
          },
          label: { show: false },
          data,
        },
      ],
    };
  }, [overview, t]);

  const recentIncidentColumns: TableColumnsType<IncidentItem> = [
    {
      title: t('incident:columns.incident'),
      key: 'title',
      render: (_, record) => (
        <div>
          <div className="text-sm font-semibold text-base">{record.title}</div>
          <div className="font-mono text-xs text-subtle">{record.monitorUrl}</div>
        </div>
      ),
    },
    {
      title: t('incident:columns.scope'),
      key: 'scope',
      width: 190,
      render: (_, record) => (
        <Space size={6} wrap>
          <span className="text-xs font-medium text-base">{record.projectName}</span>
          <Tag
            color={TAG_COLORS.environmentType[record.environmentType]}
            className="!m-0 text-[11px]"
          >
            {record.environmentName}
          </Tag>
        </Space>
      ),
    },
    {
      title: t('incident:columns.status'),
      dataIndex: 'status',
      key: 'status',
      width: 130,
      render: (status: IncidentItem['status']) => (
        <Tag color={TAG_COLORS.incidentStatus[status]} className="!m-0">
          {t(`incident:status.${status}`)}
        </Tag>
      ),
    },
    {
      title: t('incident:columns.startedAt'),
      dataIndex: 'startedAt',
      key: 'startedAt',
      width: 160,
      render: (iso: string) => (
        <span className="whitespace-nowrap text-xs text-secondary">
          {new Date(iso).toLocaleString(locale === 'en' ? 'en-US' : 'vi-VN')}
        </span>
      ),
    },
    {
      title: t('incident:columns.duration'),
      dataIndex: 'durationSeconds',
      key: 'durationSeconds',
      width: 100,
      render: (seconds: number) => (
        <code className="rounded bg-layout px-2 py-0.5 font-mono text-xs text-secondary">
          {formatDurationSeconds(seconds)}
        </code>
      ),
    },
  ];

  const openIncidents = overview?.openIncidents ?? 0;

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

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card
            title={t('charts.trendTitle')}
            className="h-full !rounded-xl border border-solid border-border"
          >
            {hourlyMetrics.length > 0 ? (
              <EChart option={trendOption} className="h-[260px] w-full" />
            ) : (
              <div className="flex h-[260px] items-center justify-center">
                <Empty image={EMPTY_IMAGE_SIMPLE} description={t('charts.trendEmpty')} />
              </div>
            )}
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card
            title={t('charts.statusTitle')}
            className="h-full !rounded-xl border border-solid border-border"
          >
            {(overview?.totalMonitors ?? 0) > 0 ? (
              <EChart option={statusBreakdownOption} className="h-[260px] w-full" />
            ) : (
              <div className="flex h-[260px] items-center justify-center">
                <Empty image={EMPTY_IMAGE_SIMPLE} description={t('charts.statusEmpty')} />
              </div>
            )}
          </Card>
        </Col>
      </Row>

      <Card
        title={t('recentIncidents.title')}
        extra={
          <Link to={ROUTES.INCIDENTS}>
            <Button type="link" size="small" className="!px-0">
              <span className="inline-flex items-center gap-1">
                {t('recentIncidents.viewAll')}
                <ArrowRight size={14} />
              </span>
            </Button>
          </Link>
        }
        className="!rounded-xl border border-solid border-border"
      >
        <Table<IncidentItem>
          rowKey="id"
          columns={recentIncidentColumns}
          dataSource={overview?.recentIncidents ?? []}
          loading={overviewQuery.isLoading}
          pagination={false}
          size="small"
          scroll={{ x: 720 }}
          locale={{
            emptyText: (
              <Empty
                image={EMPTY_IMAGE_SIMPLE}
                description={t('recentIncidents.empty')}
              />
            ),
          }}
        />
      </Card>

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
