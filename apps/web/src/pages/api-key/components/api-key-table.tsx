import { useState, type ReactElement } from 'react';
import { KeyRound, MoreHorizontal, Plus, RotateCcw, ShieldOff } from 'lucide-react';
import type { ApiKeyItem } from '@devpulse/shared-types';
import {
  Button,
  Dropdown,
  Empty,
  EMPTY_IMAGE_SIMPLE,
  Modal,
  Table,
  Tag,
  Text,
  type MenuProps,
  type TableColumnsType,
} from '../../../components/ui';
import { TAG_COLORS } from '../../../configs';
import { useLocale, useTranslation } from '../../../hooks';
import type { ApiKeyTableProps } from './api-key-components.types';

export function ApiKeyTable({
  apiKeys,
  loading,
  revoking,
  canManageKeys,
  canCreateKey,
  hasActiveFilter,
  onCreateKey,
  onResetFilter,
  onRevoke,
}: ApiKeyTableProps): ReactElement {
  const { locale } = useLocale();
  const { t } = useTranslation(['apiKey', 'common']);
  const [pendingRevoke, setPendingRevoke] = useState<ApiKeyItem | null>(null);

  const handleConfirmRevoke = async () => {
    if (!pendingRevoke) return;
    const revoked = await onRevoke(pendingRevoke);
    if (revoked) {
      setPendingRevoke(null);
    }
  };

  const columns: TableColumnsType<ApiKeyItem> = [
    {
      title: t('columns.name'),
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (name: string) => (
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-layout text-primary">
            <KeyRound size={15} />
          </div>
          <span className="font-semibold text-base">{name}</span>
        </div>
      ),
    },
    {
      title: t('columns.key'),
      dataIndex: 'maskedKey',
      key: 'maskedKey',
      width: 210,
      render: (masked: string) => (
        <code className="rounded bg-layout px-2 py-0.5 font-mono text-xs text-secondary">
          {masked}
        </code>
      ),
    },
    {
      title: t('columns.project'),
      dataIndex: 'projectName',
      key: 'projectName',
      sorter: (a, b) => a.projectName.localeCompare(b.projectName),
      render: (projectName: string) => (
        <span className="font-medium text-base">{projectName}</span>
      ),
    },
    {
      title: t('columns.environment'),
      key: 'environment',
      width: 150,
      render: (_, record) => (
        <Tag color={TAG_COLORS.environmentType[record.environmentType]} className="!m-0">
          {record.environmentName}
        </Tag>
      ),
    },
    {
      title: t('columns.status'),
      dataIndex: 'status',
      key: 'status',
      width: 120,
      sorter: (a, b) => a.status.localeCompare(b.status),
      render: (status: ApiKeyItem['status']) => (
        <Tag color={TAG_COLORS.apiKeyStatus[status]} className="!m-0">
          {t(`status.${status}`)}
        </Tag>
      ),
    },
    {
      title: t('columns.lastUsed'),
      dataIndex: 'lastUsedAt',
      key: 'lastUsedAt',
      width: 165,
      sorter: (a, b) =>
        (a.lastUsedAt ? new Date(a.lastUsedAt).getTime() : 0) -
        (b.lastUsedAt ? new Date(b.lastUsedAt).getTime() : 0),
      render: (iso: string | null) =>
        iso ? (
          <span className="whitespace-nowrap text-xs text-secondary">
            {new Date(iso).toLocaleString(locale === 'en' ? 'en-US' : 'vi-VN')}
          </span>
        ) : (
          <Text type="secondary" className="text-xs">
            {t('neverUsed')}
          </Text>
        ),
    },
    {
      title: t('columns.actions'),
      key: 'actions',
      width: 72,
      align: 'right',
      render: (_, record) => {
        if (!canManageKeys || record.status !== 'ACTIVE') return null;
        const items: MenuProps['items'] = [
          {
            key: 'revoke',
            icon: <ShieldOff size={14} />,
            label: t('actions.revoke'),
            danger: true,
          },
        ];
        return (
          <Dropdown
            trigger={['click']}
            placement="bottomRight"
            menu={{
              items,
              onClick: ({ key, domEvent }) => {
                domEvent.stopPropagation();
                if (key === 'revoke') setPendingRevoke(record);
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
      {canCreateKey && (
        <Button type="primary" icon={<Plus size={14} />} onClick={onCreateKey}>
          {t('createButton')}
        </Button>
      )}
    </Empty>
  );

  return (
    <>
      <Table<ApiKeyItem>
        rowKey="id"
        columns={columns}
        dataSource={apiKeys}
        loading={loading}
        scroll={{ x: 860 }}
        pagination={false}
        locale={{ emptyText: emptyContent }}
      />

      <Modal
        title={t('actions.confirmRevokeTitle', { name: pendingRevoke?.name ?? '' })}
        open={Boolean(pendingRevoke)}
        onCancel={() => {
          if (!revoking) setPendingRevoke(null);
        }}
        onOk={() => void handleConfirmRevoke()}
        confirmLoading={revoking}
        okText={t('actions.revoke')}
        cancelText={t('common:actions.cancel')}
        okButtonProps={{ danger: true }}
      >
        <Text>{t('actions.confirmRevoke')}</Text>
      </Modal>
    </>
  );
}
