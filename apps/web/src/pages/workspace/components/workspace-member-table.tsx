import type { ReactElement } from 'react';
import { RotateCcw, Trash2, UserPlus } from 'lucide-react';
import { WORKSPACE_ROLE_WEIGHT } from '@devpulse/shared-constants';
import type { WorkspaceMemberItem, WorkspaceRole } from '@devpulse/shared-types';
import {
  Avatar,
  Button,
  Empty,
  EMPTY_IMAGE_SIMPLE,
  Popconfirm,
  Select,
  Table,
  Tag,
  Text,
  type TableColumnsType,
} from '../../../components/ui';
import { TAG_COLORS } from '../../../configs';
import { useLocale, useTranslation } from '../../../hooks';
import type {
  AssignableWorkspaceRole,
  WorkspaceMemberTableProps,
} from './workspace-components.types';

export function WorkspaceMemberTable({
  members,
  loading,
  currentUserId,
  callerRole,
  canManageWorkspace,
  hasActiveFilter,
  onInvite,
  onResetFilter,
  onChangeRole,
  onRemoveMember,
}: WorkspaceMemberTableProps): ReactElement {
  const { locale } = useLocale();
  const { t } = useTranslation(['workspace', 'common']);

  const canModifyTarget = (target: WorkspaceMemberItem): boolean => {
    if (!canManageWorkspace) return false;
    if (target.role === 'OWNER') return false;
    if (callerRole === 'ADMIN' && target.role === 'ADMIN') return false;
    return true;
  };

  const columns: TableColumnsType<WorkspaceMemberItem> = [
    {
      title: t('members.columns.member'),
      key: 'user',
      sorter: (a, b) => a.fullName.localeCompare(b.fullName),
      render: (_, record) => {
        const initial = record.fullName.trim().charAt(0).toUpperCase() || '?';
        return (
          <div className="flex items-center gap-3">
            <Avatar size={36} className="shrink-0 !bg-primary">
              {initial}
            </Avatar>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 font-semibold text-base">
                <span className="truncate">{record.fullName}</span>
                {record.userId === currentUserId && (
                  <Tag color={TAG_COLORS.me} className="!m-0">
                    {t('common:badges.you')}
                  </Tag>
                )}
              </div>
              <Text type="secondary" className="block truncate text-xs">
                {record.email}
              </Text>
            </div>
          </div>
        );
      },
    },
    {
      title: t('members.columns.role'),
      key: 'role',
      width: 200,
      sorter: (a, b) => WORKSPACE_ROLE_WEIGHT[b.role] - WORKSPACE_ROLE_WEIGHT[a.role],
      render: (_, record) => {
        if (!canModifyTarget(record)) {
          return (
            <Tag color={TAG_COLORS.role[record.role]} className="!m-0">
              {record.role}
            </Tag>
          );
        }

        const roleOptions =
          callerRole === 'OWNER'
            ? [
                { value: 'ADMIN', label: 'ADMIN' },
                { value: 'MEMBER', label: 'MEMBER' },
                { value: 'VIEWER', label: 'VIEWER' },
              ]
            : [
                { value: 'MEMBER', label: 'MEMBER' },
                { value: 'VIEWER', label: 'VIEWER' },
              ];

        return (
          <Select<WorkspaceRole>
            size="small"
            value={record.role}
            className="w-[130px]"
            options={roleOptions}
            onChange={(val) => onChangeRole(record, val as AssignableWorkspaceRole)}
          />
        );
      },
    },
    {
      title: t('members.columns.joinedAt'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 150,
      sorter: (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      render: (iso: string) => (
        <span className="whitespace-nowrap text-xs text-secondary">
          {new Date(iso).toLocaleDateString(locale === 'en' ? 'en-US' : 'vi-VN')}
        </span>
      ),
    },
    {
      title: t('members.columns.actions'),
      key: 'actions',
      width: 110,
      align: 'right',
      render: (_, record) =>
        canModifyTarget(record) ? (
          <Popconfirm
            title={t('members.confirmRemove')}
            okText={t('common:actions.delete')}
            cancelText={t('common:actions.cancel')}
            okButtonProps={{ danger: true }}
            onConfirm={() => onRemoveMember(record)}
          >
            <Button danger type="text" size="small" icon={<Trash2 size={15} />}>
              {t('common:actions.delete')}
            </Button>
          </Popconfirm>
        ) : null,
    },
  ];

  const emptyContent = hasActiveFilter ? (
    <Empty image={EMPTY_IMAGE_SIMPLE} description={t('members.emptyFiltered')}>
      <Button icon={<RotateCcw size={14} />} onClick={onResetFilter}>
        {t('members.filters.reset')}
      </Button>
    </Empty>
  ) : (
    <Empty image={EMPTY_IMAGE_SIMPLE} description={t('members.empty')}>
      {canManageWorkspace && (
        <Button type="primary" icon={<UserPlus size={14} />} onClick={onInvite}>
          {t('members.addButton')}
        </Button>
      )}
    </Empty>
  );

  return (
    <Table<WorkspaceMemberItem>
      rowKey="id"
      columns={columns}
      dataSource={members}
      loading={loading}
      scroll={{ x: 680 }}
      pagination={false}
      locale={{ emptyText: emptyContent }}
    />
  );
}
