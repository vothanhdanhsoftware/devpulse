import type { ReactElement } from 'react';
import { Bug, CheckCheck, Eye, EyeOff, RotateCcw } from 'lucide-react';
import type { ErrorGroupItem, HttpMethod } from '@devpulse/shared-types';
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
import type { TelemetryErrorsTableProps } from './telemetry-components.types';

function resolveMethodColor(method: string): string {
  const key = method.toUpperCase() as HttpMethod;
  return TAG_COLORS.httpMethod[key] ?? 'default';
}

export function TelemetryErrorsTable({
  errors,
  loading,
  actingId,
  canManage,
  hasActiveFilter,
  onResetFilter,
  onSelectError,
  onChangeStatus,
}: TelemetryErrorsTableProps): ReactElement {
  const { locale } = useLocale();
  const { t } = useTranslation('telemetry');

  const columns: TableColumnsType<ErrorGroupItem> = [
    {
      title: t('errorColumns.error'),
      key: 'error',
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (_, record) => (
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-layout text-error">
            <Bug size={17} />
          </div>
          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={() => onSelectError(record)}
              className="cursor-pointer border-0 bg-transparent p-0 text-left text-sm font-semibold text-base transition-colors hover:text-primary"
            >
              {record.name}
            </button>
            <Tooltip title={record.message} placement="topLeft">
              <Text
                type="danger"
                className="mt-0.5 block line-clamp-1 max-w-[380px] text-xs"
              >
                {record.message}
              </Text>
            </Tooltip>
            {record.route && (
              <div className="mt-1 flex items-center gap-1.5">
                {record.method && (
                  <Tag
                    color={resolveMethodColor(record.method)}
                    className="!m-0 text-[10px]"
                  >
                    {record.method}
                  </Tag>
                )}
                <code className="rounded bg-layout px-1.5 py-0.5 font-mono text-[11px] text-secondary">
                  {record.route}
                </code>
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      title: t('errorColumns.scope'),
      key: 'scope',
      width: 185,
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
      title: t('errorColumns.occurrences'),
      dataIndex: 'occurrenceCount',
      key: 'occurrenceCount',
      width: 100,
      sorter: (a, b) => a.occurrenceCount - b.occurrenceCount,
      render: (count: number) => (
        <Tag color="volcano" className="!m-0 font-semibold">
          {count}×
        </Tag>
      ),
    },
    {
      title: t('errorColumns.status'),
      dataIndex: 'status',
      key: 'status',
      width: 120,
      sorter: (a, b) => a.status.localeCompare(b.status),
      render: (status: ErrorGroupItem['status']) => (
        <Tag color={TAG_COLORS.errorGroupStatus[status]} className="!m-0">
          {t(`errorStatus.${status}`)}
        </Tag>
      ),
    },
    {
      title: t('errorColumns.lastSeen'),
      dataIndex: 'lastSeenAt',
      key: 'lastSeenAt',
      width: 160,
      sorter: (a, b) =>
        new Date(a.lastSeenAt).getTime() - new Date(b.lastSeenAt).getTime(),
      render: (iso: string) => (
        <span className="whitespace-nowrap text-xs text-secondary">
          {new Date(iso).toLocaleString(locale === 'en' ? 'en-US' : 'vi-VN')}
        </span>
      ),
    },
    {
      title: t('errorColumns.actions'),
      key: 'actions',
      width: 125,
      align: 'right',
      render: (_, record) => {
        const isActing = actingId === record.id;
        return (
          <div className="inline-flex items-center justify-end gap-1">
            <Tooltip title={t('actions.viewStack')}>
              <Button
                type="text"
                size="small"
                aria-label={t('actions.viewStack')}
                icon={<Eye size={15} className="text-secondary" />}
                onClick={() => onSelectError(record)}
              />
            </Tooltip>
            {canManage && record.status !== 'RESOLVED' && (
              <Tooltip title={t('actions.resolve')}>
                <Button
                  type="text"
                  size="small"
                  loading={isActing}
                  aria-label={t('actions.resolve')}
                  icon={<CheckCheck size={15} className="text-success" />}
                  onClick={() => onChangeStatus(record, 'RESOLVED')}
                />
              </Tooltip>
            )}
            {canManage && record.status === 'OPEN' && (
              <Tooltip title={t('actions.ignore')}>
                <Button
                  type="text"
                  size="small"
                  loading={isActing}
                  aria-label={t('actions.ignore')}
                  icon={<EyeOff size={15} className="text-muted" />}
                  onClick={() => onChangeStatus(record, 'IGNORED')}
                />
              </Tooltip>
            )}
          </div>
        );
      },
    },
  ];

  const emptyContent = hasActiveFilter ? (
    <Empty image={EMPTY_IMAGE_SIMPLE} description={t('emptyFiltered')}>
      <Button icon={<RotateCcw size={14} />} onClick={onResetFilter}>
        {t('resetFilter')}
      </Button>
    </Empty>
  ) : (
    <Empty image={EMPTY_IMAGE_SIMPLE} description={t('emptyErrors')} />
  );

  return (
    <Table<ErrorGroupItem>
      rowKey="id"
      columns={columns}
      dataSource={errors}
      loading={loading}
      scroll={{ x: 920 }}
      pagination={false}
      locale={{ emptyText: emptyContent }}
    />
  );
}
