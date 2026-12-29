import { useState, type ReactElement } from 'react';
import {
  Activity,
  Check,
  Copy,
  Eye,
  MoreHorizontal,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { MonitorItem } from '@devpulse/shared-types';
import {
  Button,
  Dropdown,
  Empty,
  EMPTY_IMAGE_SIMPLE,
  Modal,
  Table,
  Tag,
  Text,
  Tooltip,
  toast,
  type MenuProps,
  type TableColumnsType,
} from '../../../components/ui';
import { TAG_COLORS } from '../../../configs';
import { useLocale, useTranslation } from '../../../hooks';
import { copyToClipboard } from '../../../utils';
import type { MonitorTableProps } from './monitor-components.types';

export function MonitorTable({
  monitors,
  loading,
  deleting,
  togglingId,
  canEdit,
  canDelete,
  canCreate,
  hasActiveFilter,
  onCreateMonitor,
  onResetFilter,
  onViewDetail,
  onToggle,
  onEdit,
  onDelete,
}: MonitorTableProps): ReactElement {
  const { locale } = useLocale();
  const { t } = useTranslation(['monitor', 'common']);
  const [pendingDelete, setPendingDelete] = useState<MonitorItem | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const formatInterval = (seconds: number): string => {
    if (seconds === 30) return t('intervals.30');
    if (seconds === 60) return t('intervals.60');
    if (seconds === 300) return t('intervals.300');
    if (seconds === 600) return t('intervals.600');
    return t('intervals.custom', { seconds });
  };

  const handleCopyUrl = async (url: string) => {
    const copied = await copyToClipboard(url);
    if (copied) {
      setCopiedUrl(url);
      toast.success(t('toast.copySuccess', { value: url }));
      window.setTimeout(() => {
        setCopiedUrl((prev) => (prev === url ? null : prev));
      }, 1500);
    } else {
      toast.error(t('toast.copyFailed'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    const deleted = await onDelete(pendingDelete);
    if (deleted) {
      setPendingDelete(null);
    }
  };

  const columns: TableColumnsType<MonitorItem> = [
    {
      title: t('columns.name'),
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (_, record) => {
        const isCopied = copiedUrl === record.url;
        return (
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-layout text-primary">
              <Activity size={17} />
            </div>
            <div className="min-w-0 flex-1">
              <button
                type="button"
                onClick={() => onViewDetail(record)}
                className="cursor-pointer border-0 bg-transparent p-0 text-left text-sm font-semibold text-base transition-colors hover:text-primary"
              >
                {record.name}
              </button>
              <div className="mt-1 flex items-center gap-1.5">
                <Tag
                  color={TAG_COLORS.httpMethod[record.method]}
                  className="!m-0 text-[11px]"
                >
                  {record.method}
                </Tag>
                <Tooltip title={record.url} placement="topLeft">
                  <code className="max-w-[260px] truncate rounded bg-layout px-1.5 py-0.5 font-mono text-xs text-secondary">
                    {record.url}
                  </code>
                </Tooltip>
                <Tooltip title={isCopied ? t('actions.copiedUrl') : t('actions.copyUrl')}>
                  <Button
                    type="text"
                    size="small"
                    aria-label={t('actions.copyUrl')}
                    icon={
                      isCopied ? (
                        <Check size={12} className="text-success" />
                      ) : (
                        <Copy size={12} className="text-muted" />
                      )
                    }
                    onClick={() => void handleCopyUrl(record.url)}
                  />
                </Tooltip>
              </div>
            </div>
          </div>
        );
      },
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
      width: 120,
      sorter: (a, b) => a.status.localeCompare(b.status),
      render: (status: MonitorItem['status']) => (
        <Tag color={TAG_COLORS.monitorStatus[status]} className="!m-0">
          {t(`status.${status}`)}
        </Tag>
      ),
    },
    {
      title: t('columns.interval'),
      dataIndex: 'intervalSeconds',
      key: 'intervalSeconds',
      width: 125,
      sorter: (a, b) => a.intervalSeconds - b.intervalSeconds,
      render: (seconds: number) => (
        <span className="whitespace-nowrap text-xs text-secondary">
          {formatInterval(seconds)}
        </span>
      ),
    },
    {
      title: t('columns.latency'),
      dataIndex: 'lastResponseTimeMs',
      key: 'lastResponseTimeMs',
      width: 110,
      sorter: (a, b) => (a.lastResponseTimeMs ?? -1) - (b.lastResponseTimeMs ?? -1),
      render: (ms: number | null) =>
        ms !== null ? (
          <code className="rounded bg-layout px-2 py-0.5 font-mono text-xs text-secondary">
            {ms} ms
          </code>
        ) : (
          <Text type="secondary" className="text-xs">
            —
          </Text>
        ),
    },
    {
      title: t('columns.lastChecked'),
      dataIndex: 'lastCheckedAt',
      key: 'lastCheckedAt',
      width: 155,
      sorter: (a, b) =>
        (a.lastCheckedAt ? new Date(a.lastCheckedAt).getTime() : 0) -
        (b.lastCheckedAt ? new Date(b.lastCheckedAt).getTime() : 0),
      render: (iso: string | null) =>
        iso ? (
          <span className="whitespace-nowrap text-xs text-secondary">
            {new Date(iso).toLocaleString(locale === 'en' ? 'en-US' : 'vi-VN')}
          </span>
        ) : (
          <Text type="secondary" className="text-xs">
            {t('neverChecked')}
          </Text>
        ),
    },
    {
      title: t('columns.actions'),
      key: 'actions',
      width: 120,
      align: 'right',
      render: (_, record) => {
        const items: MenuProps['items'] = [];
        if (canEdit) {
          items.push({
            key: 'edit',
            icon: <Pencil size={14} />,
            label: t('actions.edit'),
          });
        }
        if (canDelete) {
          if (items.length > 0) {
            items.push({ type: 'divider' });
          }
          items.push({
            key: 'delete',
            icon: <Trash2 size={14} />,
            label: t('actions.delete'),
            danger: true,
          });
        }

        const isToggling = togglingId === record.id;

        return (
          <div className="inline-flex items-center justify-end gap-1">
            <Tooltip title={t('actions.viewDetail')}>
              <Button
                type="text"
                size="small"
                aria-label={t('actions.viewDetail')}
                icon={<Eye size={15} className="text-secondary" />}
                onClick={() => onViewDetail(record)}
              />
            </Tooltip>

            {canEdit && (
              <Tooltip title={record.isActive ? t('actions.pause') : t('actions.resume')}>
                <Button
                  type="text"
                  size="small"
                  loading={isToggling}
                  aria-label={record.isActive ? t('actions.pause') : t('actions.resume')}
                  icon={
                    record.isActive ? (
                      <Pause size={15} className="text-warning" />
                    ) : (
                      <Play size={15} className="text-success" />
                    )
                  }
                  onClick={() => onToggle(record)}
                />
              </Tooltip>
            )}

            {items.length > 0 && (
              <Dropdown
                trigger={['click']}
                placement="bottomRight"
                menu={{
                  items,
                  onClick: ({ key, domEvent }) => {
                    domEvent.stopPropagation();
                    if (key === 'edit') onEdit(record);
                    if (key === 'delete') setPendingDelete(record);
                  },
                }}
              >
                <Button
                  type="text"
                  size="small"
                  icon={<MoreHorizontal size={16} />}
                  aria-label={t('actions.more')}
                />
              </Dropdown>
            )}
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
    <Empty image={EMPTY_IMAGE_SIMPLE} description={t('empty')}>
      {canCreate && (
        <Button type="primary" icon={<Plus size={14} />} onClick={onCreateMonitor}>
          {t('createButton')}
        </Button>
      )}
    </Empty>
  );

  return (
    <>
      <Table<MonitorItem>
        rowKey="id"
        columns={columns}
        dataSource={monitors}
        loading={loading}
        scroll={{ x: 960 }}
        pagination={false}
        locale={{ emptyText: emptyContent }}
      />

      <Modal
        title={t('actions.deleteTitle', { name: pendingDelete?.name ?? '' })}
        open={Boolean(pendingDelete)}
        onCancel={() => {
          if (!deleting) setPendingDelete(null);
        }}
        onOk={() => void handleConfirmDelete()}
        confirmLoading={deleting}
        okText={t('common:actions.delete')}
        cancelText={t('common:actions.cancel')}
        okButtonProps={{ danger: true }}
      >
        <Text>{t('actions.confirmDelete')}</Text>
      </Modal>
    </>
  );
}
