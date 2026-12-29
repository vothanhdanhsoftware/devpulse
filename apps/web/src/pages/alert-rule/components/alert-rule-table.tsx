import { useState, type ReactElement } from 'react';
import {
  Bell,
  MoreHorizontal,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { AlertRuleItem } from '@devpulse/shared-types';
import {
  Button,
  Dropdown,
  Empty,
  EMPTY_IMAGE_SIMPLE,
  Modal,
  Space,
  Table,
  Tag,
  Text,
  Tooltip,
  type MenuProps,
  type TableColumnsType,
} from '../../../components/ui';
import { TAG_COLORS } from '../../../configs';
import { useTranslation } from '../../../hooks';
import type { AlertRuleTableProps } from './alert-components.types';

export function AlertRuleTable({
  rules,
  loading,
  deleting,
  togglingId,
  canEdit,
  canDelete,
  canCreate,
  hasActiveFilter,
  onCreateRule,
  onResetFilter,
  onToggle,
  onEdit,
  onDelete,
}: AlertRuleTableProps): ReactElement {
  const { t } = useTranslation(['alert', 'common']);
  const [pendingDelete, setPendingDelete] = useState<AlertRuleItem | null>(null);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    const ok = await onDelete(pendingDelete);
    if (ok) {
      setPendingDelete(null);
    }
  };

  const columns: TableColumnsType<AlertRuleItem> = [
    {
      title: t('ruleColumns.name'),
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (name: string) => (
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-layout text-primary">
            <Bell size={15} />
          </div>
          <span className="font-semibold text-base">{name}</span>
        </div>
      ),
    },
    {
      title: t('ruleColumns.scope'),
      key: 'scope',
      width: 170,
      render: (_, record) =>
        record.projectName ? (
          <span className="text-sm font-medium text-base">{record.projectName}</span>
        ) : (
          <Tag className="!m-0">{t('allProjects')}</Tag>
        ),
    },
    {
      title: t('ruleColumns.channel'),
      key: 'channel',
      width: 200,
      render: (_, record) => (
        <Space size={6} wrap>
          <Tag color={TAG_COLORS.channelType[record.channelType]} className="!m-0">
            {record.channelType}
          </Tag>
          <span className="text-xs font-medium text-base">{record.channelName}</span>
        </Space>
      ),
    },
    {
      title: t('ruleColumns.events'),
      key: 'events',
      width: 185,
      render: (_, record) => (
        <Space size={4} wrap>
          {record.notifyOnDown && (
            <Tag color="error" className="!m-0 text-[11px]">
              {t('events.down')}
            </Tag>
          )}
          {record.notifyOnRecovered && (
            <Tag color="success" className="!m-0 text-[11px]">
              {t('events.recovered')}
            </Tag>
          )}
        </Space>
      ),
    },
    {
      title: t('ruleColumns.cooldown'),
      dataIndex: 'cooldownMinutes',
      key: 'cooldownMinutes',
      width: 105,
      render: (minutes: number) => (
        <code className="rounded bg-layout px-2 py-0.5 font-mono text-xs text-secondary">
          {minutes}m
        </code>
      ),
    },
    {
      title: t('ruleColumns.status'),
      dataIndex: 'isActive',
      key: 'isActive',
      width: 110,
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'success' : 'default'} className="!m-0">
          {isActive ? t('status.active') : t('status.paused')}
        </Tag>
      ),
    },
    {
      title: t('ruleColumns.actions'),
      key: 'actions',
      width: 96,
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
          if (items.length > 0) items.push({ type: 'divider' });
          items.push({
            key: 'delete',
            icon: <Trash2 size={14} />,
            label: t('actions.delete'),
            danger: true,
          });
        }

        return (
          <div className="inline-flex items-center justify-end gap-1">
            {canEdit && (
              <Tooltip title={record.isActive ? t('actions.pause') : t('actions.resume')}>
                <Button
                  type="text"
                  size="small"
                  loading={togglingId === record.id}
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
    <Empty image={EMPTY_IMAGE_SIMPLE} description={t('emptyRulesFiltered')}>
      <Button icon={<RotateCcw size={14} />} onClick={onResetFilter}>
        {t('filters.reset')}
      </Button>
    </Empty>
  ) : (
    <Empty image={EMPTY_IMAGE_SIMPLE} description={t('emptyRules')}>
      {canCreate && (
        <Button type="primary" icon={<Plus size={14} />} onClick={onCreateRule}>
          {t('createRuleButton')}
        </Button>
      )}
    </Empty>
  );

  return (
    <>
      <Table<AlertRuleItem>
        rowKey="id"
        columns={columns}
        dataSource={rules}
        loading={loading}
        scroll={{ x: 860 }}
        pagination={false}
        locale={{ emptyText: emptyContent }}
      />

      <Modal
        title={t('actions.deleteRuleTitle', { name: pendingDelete?.name ?? '' })}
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
        <Text>{t('actions.confirmDeleteRule')}</Text>
      </Modal>
    </>
  );
}
