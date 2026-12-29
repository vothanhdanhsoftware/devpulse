import { useEffect, useMemo, useState, type ReactElement } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Check,
  Copy,
  Pencil,
  RotateCcw,
  Search,
  Shield,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { WORKSPACE_ROLE_WEIGHT } from '@devpulse/shared-constants';
import type { WorkspaceMemberItem, WorkspaceRole } from '@devpulse/shared-types';
import {
  addWorkspaceMemberSchema,
  updateWorkspaceSchema,
  type AddWorkspaceMemberInput,
  type UpdateWorkspaceInput,
} from '@devpulse/shared-validation';
import { extractApiErrorMessage } from '../../apis';
import { PaginationComponent } from '../../components/pagination';
import { SummaryCard } from '../../components/summary-card';
import {
  Avatar,
  Button,
  Card,
  Col,
  Empty,
  EMPTY_IMAGE_SIMPLE,
  Form,
  FormField,
  Input,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Text,
  Title,
  Tooltip,
  toast,
  type TableColumnsType,
} from '../../components/ui';
import { TAG_COLORS } from '../../configs';
import {
  useAddWorkspaceMemberMutation,
  useAuth,
  useDebounce,
  useLocale,
  useRemoveWorkspaceMemberMutation,
  useTranslation,
  useUpdateWorkspaceMemberRoleMutation,
  useUpdateWorkspaceMutation,
  useWorkspaceMembersQuery,
} from '../../hooks';
import { copyToClipboard } from '../../utils';

type AssignableRole = Exclude<WorkspaceRole, 'OWNER'>;

const DEFAULT_PAGE_SIZE = 10;

const ROLE_FILTER_OPTIONS: Array<{ value: WorkspaceRole; label: WorkspaceRole }> = [
  { value: 'OWNER', label: 'OWNER' },
  { value: 'ADMIN', label: 'ADMIN' },
  { value: 'MEMBER', label: 'MEMBER' },
  { value: 'VIEWER', label: 'VIEWER' },
];

export function WorkspaceMembersPage(): ReactElement | null {
  const { currentWorkspace, user } = useAuth();
  const { locale } = useLocale();
  const { t } = useTranslation(['workspace', 'common']);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<WorkspaceRole | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [copiedSlug, setCopiedSlug] = useState(false);

  const debouncedSearch = useDebounce(search, 250);

  const workspaceId = currentWorkspace?.id;
  const membersQuery = useWorkspaceMembersQuery(workspaceId);
  const addMemberMutation = useAddWorkspaceMemberMutation(workspaceId);
  const updateWorkspaceMutation = useUpdateWorkspaceMutation(workspaceId);
  const updateRoleMutation = useUpdateWorkspaceMemberRoleMutation(workspaceId);
  const removeMemberMutation = useRemoveWorkspaceMemberMutation(workspaceId);

  const inviteForm = useForm<AddWorkspaceMemberInput>({
    resolver: zodResolver(addWorkspaceMemberSchema),
    defaultValues: {
      email: '',
      role: 'MEMBER',
    },
  });

  const renameForm = useForm<UpdateWorkspaceInput>({
    resolver: zodResolver(updateWorkspaceSchema),
    defaultValues: {
      name: currentWorkspace?.name ?? '',
    },
  });

  const callerRole: WorkspaceRole = currentWorkspace?.role ?? 'VIEWER';
  const canManageWorkspace =
    WORKSPACE_ROLE_WEIGHT[callerRole] >= WORKSPACE_ROLE_WEIGHT.ADMIN;

  const members = useMemo(() => membersQuery.data ?? [], [membersQuery.data]);
  const hasActiveFilter = search.trim().length > 0 || Boolean(filterRole);

  const filteredMembers = useMemo(() => {
    const keyword = debouncedSearch.trim().toLowerCase();
    return members.filter((item) => {
      if (filterRole && item.role !== filterRole) {
        return false;
      }
      if (!keyword) {
        return true;
      }
      return (
        item.fullName.toLowerCase().includes(keyword) ||
        item.email.toLowerCase().includes(keyword)
      );
    });
  }, [members, filterRole, debouncedSearch]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, filterRole, workspaceId]);

  const pagedMembers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredMembers.slice(start, start + pageSize);
  }, [filteredMembers, currentPage, pageSize]);

  const adminCount = useMemo(
    () => members.filter((item) => item.role === 'OWNER' || item.role === 'ADMIN').length,
    [members],
  );

  const handlePageChange = (page: number, nextPageSize: number) => {
    if (nextPageSize !== pageSize) {
      setPageSize(nextPageSize);
      setCurrentPage(1);
      return;
    }
    setCurrentPage(page);
  };

  const handleResetFilters = () => {
    setSearch('');
    setFilterRole(undefined);
    setCurrentPage(1);
  };

  const handleCopySlug = async (slug: string) => {
    const copied = await copyToClipboard(slug);
    if (copied) {
      setCopiedSlug(true);
      toast.success(t('info.copySuccess', { value: slug }));
      window.setTimeout(() => setCopiedSlug(false), 1500);
    } else {
      toast.error(t('info.copyFailed'));
    }
  };

  const onInviteSubmit = inviteForm.handleSubmit(async (values) => {
    try {
      await addMemberMutation.mutateAsync(values);
      toast.success(t('members.toast.addSuccess'));
      setInviteOpen(false);
      inviteForm.reset({ email: '', role: 'MEMBER' });
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('members.toast.addFailed')));
    }
  });

  const onRenameSubmit = renameForm.handleSubmit(async (values) => {
    try {
      await updateWorkspaceMutation.mutateAsync(values);
      toast.success(t('rename.toastSuccess'));
      setRenameOpen(false);
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('rename.toastFailed')));
    }
  });

  const handleChangeRole = async (
    member: WorkspaceMemberItem,
    nextRole: AssignableRole,
  ) => {
    try {
      await updateRoleMutation.mutateAsync({
        memberId: member.id,
        payload: { role: nextRole },
      });
      toast.success(
        t('members.toast.roleUpdateSuccess', {
          name: member.fullName,
          role: nextRole,
        }),
      );
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('members.toast.roleUpdateFailed')));
    }
  };

  const handleRemoveMember = async (member: WorkspaceMemberItem) => {
    try {
      await removeMemberMutation.mutateAsync(member.id);
      toast.success(t('members.toast.removeSuccess'));
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('members.toast.removeFailed')));
    }
  };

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
                {record.userId === user?.id && (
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
            onChange={(val) => void handleChangeRole(record, val as AssignableRole)}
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
            onConfirm={() => void handleRemoveMember(record)}
          >
            <Button danger type="text" size="small" icon={<Trash2 size={15} />}>
              {t('common:actions.delete')}
            </Button>
          </Popconfirm>
        ) : null,
    },
  ];

  if (!currentWorkspace) {
    return null;
  }

  const emptyContent = hasActiveFilter ? (
    <Empty image={EMPTY_IMAGE_SIMPLE} description={t('members.emptyFiltered')}>
      <Button icon={<RotateCcw size={14} />} onClick={handleResetFilters}>
        {t('members.filters.reset')}
      </Button>
    </Empty>
  ) : (
    <Empty image={EMPTY_IMAGE_SIMPLE} description={t('members.empty')}>
      {canManageWorkspace && (
        <Button
          type="primary"
          icon={<UserPlus size={14} />}
          onClick={() => setInviteOpen(true)}
        >
          {t('members.addButton')}
        </Button>
      )}
    </Empty>
  );

  return (
    <Space direction="vertical" size={20} className="w-full">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Title level={4} className="!m-0">
              {t('members.title')}
            </Title>
            <Tag className="!m-0 rounded-full font-medium">{members.length}</Tag>
            <div className="inline-flex items-center gap-1 rounded-md border border-solid border-border bg-surface px-2 py-0.5">
              <code className="font-mono text-xs text-secondary">
                {currentWorkspace.slug}
              </code>
              <Tooltip title={copiedSlug ? t('info.copiedSlug') : t('info.copySlug')}>
                <Button
                  type="text"
                  size="small"
                  aria-label={t('info.copySlug')}
                  icon={
                    copiedSlug ? (
                      <Check size={12} className="text-success" />
                    ) : (
                      <Copy size={12} className="text-muted" />
                    )
                  }
                  onClick={() => void handleCopySlug(currentWorkspace.slug)}
                />
              </Tooltip>
            </div>
          </div>
          <Text type="secondary" className="mt-1 block text-sm">
            {t('members.subtitle', { workspace: currentWorkspace.name })}
          </Text>
        </div>

        {canManageWorkspace && (
          <Space wrap>
            <Button
              icon={<Pencil size={15} />}
              onClick={() => {
                renameForm.reset({ name: currentWorkspace.name });
                setRenameOpen(true);
              }}
            >
              {t('info.renameButton')}
            </Button>
            <Button
              type="primary"
              icon={<UserPlus size={16} />}
              onClick={() => setInviteOpen(true)}
            >
              {t('members.addButton')}
            </Button>
          </Space>
        )}
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <SummaryCard
            label={t('members.summary.totalMembers')}
            value={members.length}
            tone="primary"
            icon={<Users size={20} />}
          />
        </Col>
        <Col xs={24} sm={8}>
          <SummaryCard
            label={t('members.summary.admins')}
            value={adminCount}
            tone="info"
            icon={<Shield size={20} />}
          />
        </Col>
        <Col xs={24} sm={8}>
          <SummaryCard
            label={t('members.summary.yourRole')}
            value={callerRole}
            tone="success"
            icon={<UserCheck size={20} />}
          />
        </Col>
      </Row>

      <Card className="!rounded-xl border border-solid border-border">
        <div className="mb-4 border-0 border-b border-solid border-border pb-4">
          <Row gutter={[12, 12]} align="middle">
            <Col xs={24} md={hasActiveFilter ? 12 : 16} lg={hasActiveFilter ? 13 : 16}>
              <Input
                allowClear
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('members.searchPlaceholder')}
                prefix={<Search size={14} className="text-muted" />}
                className="w-full"
              />
            </Col>
            <Col xs={24} md={8} lg={hasActiveFilter ? 7 : 8}>
              <Select<WorkspaceRole | undefined>
                allowClear
                placeholder={t('members.filterAllRoles')}
                value={filterRole}
                onChange={setFilterRole}
                className="w-full"
                options={ROLE_FILTER_OPTIONS}
              />
            </Col>
            {hasActiveFilter && (
              <Col xs={24} md={4}>
                <Button
                  icon={<RotateCcw size={14} />}
                  onClick={handleResetFilters}
                  className="w-full"
                >
                  {t('members.filters.reset')}
                </Button>
              </Col>
            )}
          </Row>
        </div>

        <Table<WorkspaceMemberItem>
          rowKey="id"
          columns={columns}
          dataSource={pagedMembers}
          loading={membersQuery.isLoading}
          scroll={{ x: 680 }}
          pagination={false}
          locale={{ emptyText: emptyContent }}
        />

        <PaginationComponent
          currentPage={currentPage}
          pageSize={pageSize}
          total={filteredMembers.length}
          summary={t('members.filters.result', {
            count: filteredMembers.length,
            total: members.length,
          })}
          onChange={handlePageChange}
        />
      </Card>

      <Modal
        title={t('members.addModal.title')}
        open={inviteOpen}
        onCancel={() => {
          setInviteOpen(false);
          inviteForm.reset({ email: '', role: 'MEMBER' });
        }}
        onOk={() => void onInviteSubmit()}
        confirmLoading={addMemberMutation.isPending}
        okText={t('members.addButton')}
        cancelText={t('common:actions.cancel')}
      >
        <Form layout="vertical" onSubmitCapture={(e) => void onInviteSubmit(e)}>
          <FormField
            control={inviteForm.control}
            name="email"
            label={t('members.addModal.emailLabel')}
            render={(field) => (
              <Input {...field} placeholder={t('members.addModal.emailPlaceholder')} />
            )}
          />

          <FormField
            control={inviteForm.control}
            name="role"
            label={t('members.addModal.roleLabel')}
            render={(field) => (
              <Select
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                options={[
                  ...(callerRole === 'OWNER'
                    ? [
                        {
                          value: 'ADMIN',
                          label: t('members.addModal.roles.admin'),
                        },
                      ]
                    : []),
                  {
                    value: 'MEMBER',
                    label: t('members.addModal.roles.member'),
                  },
                  {
                    value: 'VIEWER',
                    label: t('members.addModal.roles.viewer'),
                  },
                ]}
              />
            )}
          />
        </Form>
      </Modal>

      <Modal
        title={t('rename.modalTitle')}
        open={renameOpen}
        onCancel={() => setRenameOpen(false)}
        onOk={() => void onRenameSubmit()}
        confirmLoading={updateWorkspaceMutation.isPending}
        okText={t('common:actions.save')}
        cancelText={t('common:actions.cancel')}
      >
        <Form layout="vertical" onSubmitCapture={(e) => void onRenameSubmit(e)}>
          <FormField
            control={renameForm.control}
            name="name"
            label={t('rename.newNameLabel')}
            render={(field) => <Input {...field} />}
          />
        </Form>
      </Modal>
    </Space>
  );
}
