import { useState, type ReactElement } from 'react';
import {
  Check,
  Copy,
  FolderKanban,
  KeyRound,
  Layers,
  MoreHorizontal,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { ProjectSummary } from '@devpulse/shared-types';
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
import type { ProjectTableProps } from './project-components.types';

export function ProjectTable({
  projects,
  loading,
  deleting,
  canEdit,
  canDelete,
  hasActiveFilter,
  onCreateProject,
  onResetFilter,
  onViewEnvironments,
  onViewApiKeys,
  onEdit,
  onDelete,
}: ProjectTableProps): ReactElement {
  const { locale } = useLocale();
  const { t } = useTranslation(['project', 'common']);
  const [pendingDelete, setPendingDelete] = useState<ProjectSummary | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const handleCopySlug = async (slug: string) => {
    const copied = await copyToClipboard(slug);
    if (copied) {
      setCopiedSlug(slug);
      toast.success(t('toast.copySuccess', { value: slug }));
      window.setTimeout(() => {
        setCopiedSlug((prev) => (prev === slug ? null : prev));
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

  const columns: TableColumnsType<ProjectSummary> = [
    {
      title: t('columns.name'),
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (_, record) => (
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-layout text-primary">
            <FolderKanban size={17} />
          </div>
          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={() => onViewEnvironments(record)}
              className="cursor-pointer border-0 bg-transparent p-0 text-left text-sm font-semibold text-base transition-colors hover:text-primary"
            >
              {record.name}
            </button>
            {record.description && (
              <Tooltip title={record.description} placement="topLeft">
                <Text
                  type="secondary"
                  className="mt-0.5 block line-clamp-1 max-w-[360px] text-xs"
                >
                  {record.description}
                </Text>
              </Tooltip>
            )}
          </div>
        </div>
      ),
    },
    {
      title: t('columns.slug'),
      dataIndex: 'slug',
      key: 'slug',
      width: 210,
      render: (slug: string) => {
        const isCopied = copiedSlug === slug;
        return (
          <div className="inline-flex max-w-full items-center gap-1">
            <code className="truncate rounded bg-layout px-2 py-0.5 font-mono text-xs text-secondary">
              {slug}
            </code>
            <Tooltip title={isCopied ? t('actions.copiedSlug') : t('actions.copySlug')}>
              <Button
                type="text"
                size="small"
                aria-label={t('actions.copySlug')}
                icon={
                  isCopied ? (
                    <Check size={13} className="text-success" />
                  ) : (
                    <Copy size={13} className="text-muted" />
                  )
                }
                onClick={() => void handleCopySlug(slug)}
              />
            </Tooltip>
          </div>
        );
      },
    },
    {
      title: t('columns.environments'),
      dataIndex: 'environmentCount',
      key: 'environmentCount',
      width: 130,
      sorter: (a, b) => a.environmentCount - b.environmentCount,
      render: (count: number, record) => (
        <Tooltip title={t('actions.viewEnvs')}>
          <button
            type="button"
            onClick={() => onViewEnvironments(record)}
            className="cursor-pointer border-0 bg-transparent p-0"
          >
            <Tag
              color={TAG_COLORS.environment}
              className="!m-0 inline-flex items-center gap-1 transition-opacity hover:opacity-80"
            >
              <Layers size={12} />
              <span>{count}</span>
            </Tag>
          </button>
        </Tooltip>
      ),
    },
    {
      title: t('columns.apiKeys'),
      dataIndex: 'apiKeyCount',
      key: 'apiKeyCount',
      width: 115,
      sorter: (a, b) => a.apiKeyCount - b.apiKeyCount,
      render: (count: number, record) => (
        <Tooltip title={t('actions.viewApiKeys')}>
          <button
            type="button"
            onClick={() => onViewApiKeys(record)}
            className="cursor-pointer border-0 bg-transparent p-0"
          >
            <Tag className="!m-0 inline-flex items-center gap-1 transition-opacity hover:opacity-80">
              <KeyRound size={12} />
              <span>{count}</span>
            </Tag>
          </button>
        </Tooltip>
      ),
    },
    {
      title: t('columns.createdAt'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 130,
      sorter: (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      render: (iso: string) => (
        <span className="whitespace-nowrap text-xs text-secondary">
          {new Date(iso).toLocaleDateString(locale === 'en' ? 'en-US' : 'vi-VN')}
        </span>
      ),
    },
    {
      title: t('columns.actions'),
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

        return (
          <div className="inline-flex items-center justify-end gap-1">
            <Tooltip title={t('actions.viewEnvs')}>
              <Button
                type="text"
                size="small"
                icon={<Layers size={15} className="text-secondary" />}
                aria-label={t('actions.viewEnvs')}
                onClick={() => onViewEnvironments(record)}
              />
            </Tooltip>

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
      {canEdit && (
        <Button type="primary" icon={<Plus size={14} />} onClick={onCreateProject}>
          {t('createButton')}
        </Button>
      )}
    </Empty>
  );

  return (
    <>
      <Table<ProjectSummary>
        rowKey="id"
        columns={columns}
        dataSource={projects}
        loading={loading}
        scroll={{ x: 760 }}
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
