import { useState, type ReactElement } from 'react';
import { Plus, Radio, Send, Trash2 } from 'lucide-react';
import type { NotificationChannelItem } from '@devpulse/shared-types';
import {
  Button,
  Empty,
  EMPTY_IMAGE_SIMPLE,
  Modal,
  Table,
  Tag,
  Text,
  Tooltip,
  type TableColumnsType,
} from '../../../components/ui';
import { TAG_COLORS } from '../../../configs';
import { useLocale, useTranslation } from '../../../hooks';
import type { NotificationChannelTableProps } from './alert-components.types';

export function NotificationChannelTable({
  channels,
  loading,
  deleting,
  testingId,
  canManage,
  onCreateChannel,
  onTest,
  onDelete,
}: NotificationChannelTableProps): ReactElement {
  const { locale } = useLocale();
  const { t } = useTranslation(['alert', 'common']);
  const [pendingDelete, setPendingDelete] = useState<NotificationChannelItem | null>(
    null,
  );

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    const ok = await onDelete(pendingDelete);
    if (ok) {
      setPendingDelete(null);
    }
  };

  const columns: TableColumnsType<NotificationChannelItem> = [
    {
      title: t('channelColumns.name'),
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (name: string) => (
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-layout text-info">
            <Radio size={15} />
          </div>
          <span className="font-semibold text-base">{name}</span>
        </div>
      ),
    },
    {
      title: t('channelColumns.type'),
      dataIndex: 'type',
      key: 'type',
      width: 140,
      render: (type: NotificationChannelItem['type']) => (
        <Tag color={TAG_COLORS.channelType[type]} className="!m-0">
          {t(`channelTypes.${type}`)}
        </Tag>
      ),
    },
    {
      title: t('channelColumns.target'),
      dataIndex: 'targetSummary',
      key: 'targetSummary',
      render: (target: string) => (
        <code className="rounded bg-layout px-2 py-0.5 font-mono text-xs text-secondary">
          {target}
        </code>
      ),
    },
    {
      title: t('channelColumns.rules'),
      dataIndex: 'ruleCount',
      key: 'ruleCount',
      width: 115,
      render: (count: number) => <Tag className="!m-0">{count}</Tag>,
    },
    {
      title: t('channelColumns.createdAt'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 130,
      render: (iso: string) => (
        <span className="whitespace-nowrap text-xs text-secondary">
          {new Date(iso).toLocaleDateString(locale === 'en' ? 'en-US' : 'vi-VN')}
        </span>
      ),
    },
    {
      title: t('channelColumns.actions'),
      key: 'actions',
      width: 120,
      align: 'right',
      render: (_, record) =>
        canManage ? (
          <div className="inline-flex items-center justify-end gap-1">
            <Tooltip title={t('actions.test')}>
              <Button
                type="text"
                size="small"
                loading={testingId === record.id}
                aria-label={t('actions.test')}
                icon={<Send size={14} className="text-primary" />}
                onClick={() => onTest(record)}
              />
            </Tooltip>
            <Tooltip title={t('actions.delete')}>
              <Button
                danger
                type="text"
                size="small"
                aria-label={t('actions.delete')}
                icon={<Trash2 size={14} />}
                onClick={() => setPendingDelete(record)}
              />
            </Tooltip>
          </div>
        ) : null,
    },
  ];

  return (
    <>
      <Table<NotificationChannelItem>
        rowKey="id"
        columns={columns}
        dataSource={channels}
        loading={loading}
        scroll={{ x: 760 }}
        pagination={false}
        locale={{
          emptyText: (
            <Empty image={EMPTY_IMAGE_SIMPLE} description={t('emptyChannels')}>
              {canManage && (
                <Button
                  type="primary"
                  icon={<Plus size={14} />}
                  onClick={onCreateChannel}
                >
                  {t('createChannelButton')}
                </Button>
              )}
            </Empty>
          ),
        }}
      />

      <Modal
        title={t('actions.deleteChannelTitle', { name: pendingDelete?.name ?? '' })}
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
        <Text>{t('actions.confirmDeleteChannel')}</Text>
      </Modal>
    </>
  );
}
