import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Trash2, UserPlus } from 'lucide-react';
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
import {
  Button,
  Card,
  Descriptions,
  DescriptionsItem,
  Form,
  FormField,
  Input,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Text,
  Title,
  toast,
  type TableColumnsType,
} from '../../components/ui';
import { TAG_COLORS } from '../../configs';
import {
  useAddWorkspaceMemberMutation,
  useAuth,
  useLocale,
  useRemoveWorkspaceMemberMutation,
  useUpdateWorkspaceMemberRoleMutation,
  useUpdateWorkspaceMutation,
  useWorkspaceMembersQuery,
} from '../../hooks';

type AssignableRole = Exclude<WorkspaceRole, 'OWNER'>;

export function WorkspaceMembersPage() {
  const { currentWorkspace, user, refreshAccount } = useAuth();
  const { t, locale } = useLocale();

  const [inviteOpen, setInviteOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);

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

  const onInviteSubmit = inviteForm.handleSubmit(async (values) => {
    try {
      await addMemberMutation.mutateAsync(values);
      toast.success(t('workspace.members.addSuccess'));
      setInviteOpen(false);
      inviteForm.reset({ email: '', role: 'MEMBER' });
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('workspace.members.addFailed')));
    }
  });

  const onRenameSubmit = renameForm.handleSubmit(async (values) => {
    try {
      await updateWorkspaceMutation.mutateAsync(values);
      await refreshAccount();
      toast.success(t('workspace.rename.success'));
      setRenameOpen(false);
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('workspace.rename.failed')));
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
        `${t('workspace.members.roleUpdateSuccess')}: ${member.fullName} → ${nextRole}`,
      );
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('workspace.members.roleUpdateFailed')));
    }
  };

  const handleRemoveMember = async (member: WorkspaceMemberItem) => {
    try {
      await removeMemberMutation.mutateAsync(member.id);
      toast.success(t('workspace.members.removeSuccess'));
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('workspace.members.removeFailed')));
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
      title: t('workspace.members.colMember'),
      key: 'user',
      render: (_, record) => (
        <div>
          <div className="font-semibold">
            {record.fullName}{' '}
            {record.userId === user?.id && (
              <Tag color={TAG_COLORS.me} className="!ml-1.5">
                {t('common.you')}
              </Tag>
            )}
          </div>
          <Text type="secondary" className="text-[13px]">
            {record.email}
          </Text>
        </div>
      ),
    },
    {
      title: t('workspace.members.colRole'),
      key: 'role',
      width: 200,
      render: (_, record) => {
        if (!canModifyTarget(record)) {
          return <Tag color={TAG_COLORS.role[record.role]}>{record.role}</Tag>;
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
      title: t('workspace.members.colJoinedAt'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (iso: string) =>
        new Date(iso).toLocaleDateString(locale === 'en' ? 'en-US' : 'vi-VN'),
    },
    {
      title: t('workspace.members.colActions'),
      key: 'actions',
      width: 120,
      render: (_, record) =>
        canModifyTarget(record) ? (
          <Popconfirm
            title={t('workspace.members.confirmRemove')}
            okText={t('common.delete')}
            cancelText={t('common.cancel')}
            okButtonProps={{ danger: true }}
            onConfirm={() => void handleRemoveMember(record)}
          >
            <Button danger type="text" size="small" icon={<Trash2 size={15} />}>
              {t('common.delete')}
            </Button>
          </Popconfirm>
        ) : null,
    },
  ];

  if (!currentWorkspace) {
    return null;
  }

  const members = membersQuery.data ?? [];

  return (
    <Space direction="vertical" size={16} className="w-full">
      <Card
        title={t('workspace.info.title')}
        extra={
          canManageWorkspace && (
            <Button
              size="small"
              icon={<Pencil size={14} />}
              onClick={() => {
                renameForm.reset({ name: currentWorkspace.name });
                setRenameOpen(true);
              }}
            >
              {t('workspace.info.renameButton')}
            </Button>
          )
        }
      >
        <Descriptions column={{ xs: 1, sm: 3 }} size="small">
          <DescriptionsItem label={t('workspace.switcher.nameLabel')}>
            <strong>{currentWorkspace.name}</strong>
          </DescriptionsItem>
          <DescriptionsItem label={t('workspace.info.slug')}>
            <code>{currentWorkspace.slug}</code>
          </DescriptionsItem>
          <DescriptionsItem label={t('workspace.info.yourRole')}>
            <Tag color={TAG_COLORS.role[callerRole]}>{callerRole}</Tag>
          </DescriptionsItem>
        </Descriptions>
      </Card>

      <Card
        title={
          <Space>
            <Title level={5} className="!m-0">
              {t('workspace.members.title')} ({members.length})
            </Title>
          </Space>
        }
        extra={
          canManageWorkspace && (
            <Button
              type="primary"
              icon={<UserPlus size={16} />}
              onClick={() => setInviteOpen(true)}
            >
              {t('workspace.members.addButton')}
            </Button>
          )
        }
      >
        <Table<WorkspaceMemberItem>
          rowKey="id"
          columns={columns}
          dataSource={members}
          loading={membersQuery.isLoading}
          pagination={false}
        />
      </Card>

      <Modal
        title={t('workspace.members.addModalTitle')}
        open={inviteOpen}
        onCancel={() => {
          setInviteOpen(false);
          inviteForm.reset({ email: '', role: 'MEMBER' });
        }}
        onOk={() => void onInviteSubmit()}
        confirmLoading={addMemberMutation.isPending}
        okText={t('workspace.members.addButton')}
        cancelText={t('common.cancel')}
      >
        <Form layout="vertical" onSubmitCapture={(e) => void onInviteSubmit(e)}>
          <FormField
            control={inviteForm.control}
            name="email"
            label={t('workspace.members.emailLabel')}
            render={(field) => <Input {...field} placeholder="teammate@company.com" />}
          />

          <FormField
            control={inviteForm.control}
            name="role"
            label={t('workspace.members.roleLabel')}
            render={(field) => (
              <Select
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                options={[
                  ...(callerRole === 'OWNER'
                    ? [{ value: 'ADMIN', label: t('workspace.members.roleAdminDesc') }]
                    : []),
                  { value: 'MEMBER', label: t('workspace.members.roleMemberDesc') },
                  { value: 'VIEWER', label: t('workspace.members.roleViewerDesc') },
                ]}
              />
            )}
          />
        </Form>
      </Modal>

      <Modal
        title={t('workspace.rename.modalTitle')}
        open={renameOpen}
        onCancel={() => setRenameOpen(false)}
        onOk={() => void onRenameSubmit()}
        confirmLoading={updateWorkspaceMutation.isPending}
        okText={t('common.save')}
        cancelText={t('common.cancel')}
      >
        <Form layout="vertical" onSubmitCapture={(e) => void onRenameSubmit(e)}>
          <FormField
            control={renameForm.control}
            name="name"
            label={t('workspace.rename.newNameLabel')}
            render={(field) => <Input {...field} />}
          />
        </Form>
      </Modal>
    </Space>
  );
}
