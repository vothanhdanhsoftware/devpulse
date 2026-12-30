import type { ReactElement } from 'react';
import { AlertTriangle, CheckCheck, Eye, RotateCcw } from 'lucide-react';
import type { IncidentItem } from '@devpulse/shared-types';
import { formatDurationSeconds } from '@devpulse/shared-utils';
import {
  Button,
  Empty,
  EMPTY_IMAGE_SIMPLE,
  Table,
  Tag,
  Text,
  Tooltip,
  type TableColumnsType,
} from '../../../components/ui';
import { TAG_COLORS } from '../../../configs';
import { useLocale, useTranslation } from '../../../hooks';
import type { IncidentTableProps } from './incident-components.types';

export function IncidentTable({
  incidents,
  loading,
  actingId,
  canManage,
  hasActiveFilter,
  onResetFilter,
  onAcknowledge,
  onResolve,
}: IncidentTableProps): ReactElement {
  const { locale } = useLocale();
  const { t } = useTranslation('incident');

  const columns: TableColumnsType<IncidentItem> = [
    {
      title: t('columns.incident'),
      key: 'incident',
      sorter: (a, b) => a.title.localeCompare(b.title),
      render: (_, record) => (
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-layout text-error">
            <AlertTriangle size={17} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-base">{record.title}</div>
            <div className="mt-0.5 truncate font-mono text-xs text-subtle">
              {record.monitorUrl}
            </div>
            {record.cause && (
              <Tooltip title={record.cause} placement="topLeft">
                <Text
                  type="danger"
                  className="mt-0.5 block line-clamp-1 max-w-[360px] text-xs"
                >
                  {record.cause}
                </Text>
              </Tooltip>
            )}
          </div>
        </div>
      ),
    },
    {
      title: t('columns.scope'),
      key: 'scope',
      width: 190,
      sorter: (a, b) => a.projectName.localeCompare(b.projectName),
      render: (_, record) => (
        <div className="flex flex-col items-start gap-1">
          <span className="text-sm font-medium text-base">{record.projectName}</span>
          <Tag
            color={TAG_COLORS.environmentType[record.environmentType]}
            className="!m-0 text-[11px]"
          >
            {record.environmentName}
          </Tag>
        </div>
      ),
    },
    {
      title: t('columns.status'),
      dataIndex: 'status',
      key: 'status',
      width: 135,
      sorter: (a, b) => a.status.localeCompare(b.status),
      render: (status: IncidentItem['status']) => (
        <Tag color={TAG_COLORS.incidentStatus[status]} className="!m-0">
          {t(`status.${status}`)}
        </Tag>
      ),
    },
    {
      title: t('columns.startedAt'),
      dataIndex: 'startedAt',
      key: 'startedAt',
      width: 165,
      sorter: (a, b) => new Date(a.startedAt).getTime() - new Date(b.startedAt).getTime(),
      render: (iso: string) => (
        <span className="whitespace-nowrap text-xs text-secondary">
          {new Date(iso).toLocaleString(locale === 'en' ? 'en-US' : 'vi-VN')}
        </span>
      ),
    },
    {
      title: t('columns.duration'),
      dataIndex: 'durationSeconds',
      key: 'durationSeconds',
      width: 115,
      sorter: (a, b) => a.durationSeconds - b.durationSeconds,
      render: (seconds: number, record) => (
        <div className="flex flex-col">
          <code className="w-fit rounded bg-layout px-2 py-0.5 font-mono text-xs text-secondary">
            {formatDurationSeconds(seconds)}
          </code>
          {record.status !== 'RESOLVED' && (
            <Text type="secondary" className="mt-0.5 text-[11px]">
              {t('ongoing')}
            </Text>
          )}
        </div>
      ),
    },
    {
      title: t('columns.actions'),
      key: 'actions',
      width: 110,
      align: 'right',
      render: (_, record) => {
        if (!canManage || record.status === 'RESOLVED') {
          return null;
        }
        const isActing = actingId === record.id;

        return (
          <div className="inline-flex items-center justify-end gap-1">
            {record.status === 'OPEN' && (
              <Tooltip title={t('actions.acknowledge')}>
                <Button
                  type="text"
                  size="small"
                  loading={isActing}
                  aria-label={t('actions.acknowledge')}
                  icon={<Eye size={15} className="text-warning" />}
                  onClick={() => onAcknowledge(record)}
                />
              </Tooltip>
            )}
            <Tooltip title={t('actions.resolve')}>
              <Button
                type="text"
                size="small"
                loading={isActing}
                aria-label={t('actions.resolve')}
                icon={<CheckCheck size={15} className="text-success" />}
                onClick={() => onResolve(record)}
              />
            </Tooltip>
          </div>
        );
      },
    },
  ];

  const emptyContent = hasActiveFilter ? (
    <Empty image={EMPTY_IMAGE_SIMPLE} description={t('emptyFiltered')}>
      <Button icon={<RotateCcw size={14} />} onClick={onResetFilter}>
        {t('filters.reset')}
      </Button>
    </Empty>
  ) : (
    <Empty image={EMPTY_IMAGE_SIMPLE} description={t('empty')} />
  );

  return (
    <Table<IncidentItem>
      rowKey="id"
      columns={columns}
      dataSource={incidents}
      loading={loading}
      scroll={{ x: 900 }}
      pagination={false}
      locale={{ emptyText: emptyContent }}
    />
  );
}
