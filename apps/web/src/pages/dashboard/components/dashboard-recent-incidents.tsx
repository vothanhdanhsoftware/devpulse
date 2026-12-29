import type { ReactElement } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { IncidentItem } from '@devpulse/shared-types';
import { formatDurationSeconds } from '@devpulse/shared-utils';
import {
  Button,
  Card,
  Empty,
  EMPTY_IMAGE_SIMPLE,
  Space,
  Table,
  Tag,
  type TableColumnsType,
} from '../../../components/ui';
import { ROUTES, TAG_COLORS } from '../../../configs';
import { useLocale, useTranslation } from '../../../hooks';
import type { DashboardRecentIncidentsProps } from './dashboard-components.types';

export function DashboardRecentIncidents({
  incidents,
  loading,
}: DashboardRecentIncidentsProps): ReactElement {
  const { locale } = useLocale();
  const { t } = useTranslation(['dashboard', 'incident']);

  const columns: TableColumnsType<IncidentItem> = [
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

  return (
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
        columns={columns}
        dataSource={incidents}
        loading={loading}
        pagination={false}
        size="small"
        scroll={{ x: 720 }}
        locale={{
          emptyText: (
            <Empty image={EMPTY_IMAGE_SIMPLE} description={t('recentIncidents.empty')} />
          ),
        }}
      />
    </Card>
  );
}
