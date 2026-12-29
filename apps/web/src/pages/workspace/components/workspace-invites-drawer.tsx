import { useState, type ReactElement } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Copy, Link2, Plus, ShieldOff } from 'lucide-react';
import { useForm } from 'react-hook-form';
import type { WorkspaceInviteItem } from '@devpulse/shared-types';
import {
  createWorkspaceInviteSchema,
  type CreateWorkspaceInviteInput,
} from '@devpulse/shared-validation';
import { extractApiErrorMessage } from '../../../apis';
import {
  Alert,
  Button,
  Card,
  Col,
  Drawer,
  Empty,
  EMPTY_IMAGE_SIMPLE,
  Form,
  FormField,
  InputNumber,
  Popconfirm,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Text,
  Tooltip,
  toast,
  type TableColumnsType,
} from '../../../components/ui';
import { TAG_COLORS } from '../../../configs';
import {
  useCreateWorkspaceInviteMutation,
  useLocale,
  useRevokeWorkspaceInviteMutation,
  useTranslation,
  useWorkspaceInvitesQuery,
} from '../../../hooks';
import { copyToClipboard } from '../../../utils';
import type { WorkspaceInvitesDrawerProps } from './workspace-components.types';

function buildInviteUrl(token: string): string {
  if (typeof window === 'undefined') {
    return `/invite/${token}`;
  }
  return `${window.location.origin}/invite/${token}`;
}

export function WorkspaceInvitesDrawer({
  open,
  workspaceId,
  callerRole,
  onClose,
}: WorkspaceInvitesDrawerProps): ReactElement {
  const { locale } = useLocale();
  const { t } = useTranslation(['workspace', 'common']);

  const invitesQuery = useWorkspaceInvitesQuery(open ? workspaceId : undefined);
  const createMutation = useCreateWorkspaceInviteMutation(workspaceId);
  const revokeMutation = useRevokeWorkspaceInviteMutation(workspaceId);

  const [latestUrl, setLatestUrl] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const form = useForm<CreateWorkspaceInviteInput>({
    resolver: zodResolver(createWorkspaceInviteSchema),
    defaultValues: {
      role: 'MEMBER',
      expiresInHours: 168,
      maxUses: null,
    },
  });

  const handleCopy = async (key: string, url: string) => {
    const copied = await copyToClipboard(url);
    if (copied) {
      setCopiedId(key);
      toast.success(t('invites.toast.copySuccess'));
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === key ? null : prev));
      }, 1500);
    } else {
      toast.error(t('invites.toast.copyFailed'));
    }
  };

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      const created = await createMutation.mutateAsync(values);
      const url = buildInviteUrl(created.token);
      setLatestUrl(url);
      toast.success(t('invites.toast.createSuccess'));
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('invites.toast.createFailed')));
    }
  });

  const handleRevoke = async (invite: WorkspaceInviteItem) => {
    try {
      await revokeMutation.mutateAsync(invite.id);
      toast.success(t('invites.toast.revokeSuccess'));
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('invites.toast.revokeFailed')));
    }
  };

  const invites = invitesQuery.data ?? [];

  const columns: TableColumnsType<WorkspaceInviteItem> = [
    {
      title: t('invites.columns.role'),
      dataIndex: 'role',
      key: 'role',
      width: 105,
      render: (role: WorkspaceInviteItem['role']) => (
        <Tag color={TAG_COLORS.role[role]} className="!m-0">
          {role}
        </Tag>
      ),
    },
    {
      title: t('invites.columns.uses'),
      key: 'uses',
      width: 95,
      render: (_, record) => (
        <code className="rounded bg-layout px-1.5 py-0.5 font-mono text-xs text-secondary">
          {record.usedCount} / {record.maxUses ?? '∞'}
        </code>
      ),
    },
    {
      title: t('invites.columns.expiresAt'),
      dataIndex: 'expiresAt',
      key: 'expiresAt',
      width: 115,
      render: (iso: string) => (
        <span className="whitespace-nowrap text-xs text-secondary">
          {new Date(iso).toLocaleDateString(locale === 'en' ? 'en-US' : 'vi-VN')}
        </span>
      ),
    },
    {
      title: t('invites.columns.status'),
      dataIndex: 'isActive',
      key: 'isActive',
      width: 105,
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'success' : 'default'} className="!m-0">
          {isActive ? t('invites.status.active') : t('invites.status.inactive')}
        </Tag>
      ),
    },
    {
      title: t('invites.columns.actions'),
      key: 'actions',
      width: 96,
      align: 'right',
      render: (_, record) => {
        const url = buildInviteUrl(record.token);
        const isCopied = copiedId === record.id;

        return (
          <div className="inline-flex items-center justify-end gap-1">
            {record.isActive && (
              <>
                <Tooltip
                  title={
                    isCopied ? t('invites.actions.copied') : t('invites.actions.copy')
                  }
                >
                  <Button
                    type="text"
                    size="small"
                    aria-label={t('invites.actions.copy')}
                    icon={
                      isCopied ? (
                        <Check size={14} className="text-success" />
                      ) : (
                        <Copy size={14} className="text-primary" />
                      )
                    }
                    onClick={() => void handleCopy(record.id, url)}
                  />
                </Tooltip>
                <Popconfirm
                  title={t('invites.actions.confirmRevoke')}
                  okText={t('invites.actions.revoke')}
                  cancelText={t('common:actions.cancel')}
                  okButtonProps={{ danger: true }}
                  onConfirm={() => void handleRevoke(record)}
                >
                  <Tooltip title={t('invites.actions.revoke')}>
                    <Button
                      danger
                      type="text"
                      size="small"
                      aria-label={t('invites.actions.revoke')}
                      icon={<ShieldOff size={14} />}
                    />
                  </Tooltip>
                </Popconfirm>
              </>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <Drawer
      title={
        <Space size={8}>
          <Link2 size={17} className="text-primary" />
          <span>{t('invites.drawerTitle')}</span>
        </Space>
      }
      open={open}
      onClose={() => {
        setLatestUrl(null);
        onClose();
      }}
      width={600}
    >
      <Space direction="vertical" size={20} className="w-full">
        <Card
          size="small"
          title={t('invites.createSectionTitle')}
          className="!rounded-xl border border-solid border-border"
        >
          <Form layout="vertical" onSubmitCapture={(e) => void onSubmit(e)}>
            <Row gutter={[12, 0]}>
              <Col xs={24} sm={12}>
                <FormField
                  control={form.control}
                  name="role"
                  label={t('invites.roleLabel')}
                  render={(field) => (
                    <Select
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      className="w-full"
                      options={[
                        ...(callerRole === 'OWNER'
                          ? [{ value: 'ADMIN', label: 'ADMIN' }]
                          : []),
                        { value: 'MEMBER', label: 'MEMBER' },
                        { value: 'VIEWER', label: 'VIEWER' },
                      ]}
                    />
                  )}
                />
              </Col>
              <Col xs={24} sm={12}>
                <FormField
                  control={form.control}
                  name="expiresInHours"
                  label={t('invites.expiresLabel')}
                  render={(field) => (
                    <Select<number>
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      className="w-full"
                      options={[
                        { value: 24, label: t('invites.expiryOptions.24') },
                        { value: 168, label: t('invites.expiryOptions.168') },
                        { value: 720, label: t('invites.expiryOptions.720') },
                      ]}
                    />
                  )}
                />
              </Col>
            </Row>

            <FormField
              control={form.control}
              name="maxUses"
              label={t('invites.maxUsesLabel')}
              render={(field) => (
                <InputNumber
                  value={field.value ?? undefined}
                  onChange={(val) => field.onChange(typeof val === 'number' ? val : null)}
                  onBlur={field.onBlur}
                  min={1}
                  max={1000}
                  placeholder={t('invites.maxUsesPlaceholder')}
                  className="w-full"
                />
              )}
            />

            <Button
              type="primary"
              htmlType="submit"
              icon={<Plus size={14} />}
              loading={createMutation.isPending}
              block
            >
              {t('invites.createButton')}
            </Button>
          </Form>
        </Card>

        {latestUrl && (
          <Alert
            type="success"
            showIcon
            message={t('invites.latestLinkLabel')}
            description={
              <div className="mt-2 flex items-center gap-2 rounded-lg border border-solid border-border bg-surface p-2">
                <code className="flex-1 break-all font-mono text-xs text-secondary">
                  {latestUrl}
                </code>
                <Button
                  size="small"
                  type="primary"
                  icon={copiedId === 'latest' ? <Check size={13} /> : <Copy size={13} />}
                  onClick={() => void handleCopy('latest', latestUrl)}
                >
                  {copiedId === 'latest'
                    ? t('invites.actions.copied')
                    : t('invites.actions.copy')}
                </Button>
              </div>
            }
          />
        )}

        <div>
          <Text strong className="mb-2.5 block text-sm">
            {t('invites.listTitle', { count: invites.length })}
          </Text>
          <Table<WorkspaceInviteItem>
            rowKey="id"
            columns={columns}
            dataSource={invites}
            loading={invitesQuery.isLoading}
            pagination={false}
            size="small"
            scroll={{ x: 520 }}
            locale={{
              emptyText: (
                <Empty image={EMPTY_IMAGE_SIMPLE} description={t('invites.empty')} />
              ),
            }}
          />
        </div>
      </Space>
    </Drawer>
  );
}
