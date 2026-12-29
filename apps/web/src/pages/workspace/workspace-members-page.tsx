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
  useTranslation,
  useUpdateWorkspaceMemberRoleMutation,
  useUpdateWorkspaceMutation,
  useWorkspaceMembersQuery,
} from '../../hooks';

type AssignableRole = Exclude<WorkspaceRole, 'OWNER'>;

export function WorkspaceMembersPage() {
  const { currentWorkspace, user } = useAuth();
  const { locale } = useLocale();
  const { t } = useTranslation(['workspace', 'common']);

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
      render: (_, record) => (
        <div>
          <div className="font-semibold">
            {record.fullName}{' '}
            {record.userId === user?.id && (
              <Tag color={TAG_COLORS.me} className="!ml-1.5">
                {t('common:badges.you')}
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
      title: t('members.columns.role'),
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
      title: t('members.columns.joinedAt'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (iso: string) =>
        new Date(iso).toLocaleDateString(locale === 'en' ? 'en-US' : 'vi-VN'),
    },
    {
      title: t('members.columns.actions'),
      key: 'actions',
      width: 120,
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

  const members = membersQuery.data ?? [];

  return (
    <Space direction="vertical" size={16} className="w-full">
      <Card
        title={t('info.title')}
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
              {t('info.renameButton')}
            </Button>
          )
        }
      >
        <Descriptions column={{ xs: 1, sm: 3 }} size="small">
          <DescriptionsItem label={t('info.nameLabel')}>
            <strong>{currentWorkspace.name}</strong>
          </DescriptionsItem>
          <DescriptionsItem label={t('info.slugLabel')}>
            <code>{currentWorkspace.slug}</code>
          </DescriptionsItem>
          <DescriptionsItem label={t('info.yourRoleLabel')}>
            <Tag color={TAG_COLORS.role[callerRole]}>{callerRole}</Tag>
          </DescriptionsItem>
        </Descriptions>
      </Card>

      <Card
        title={
          <Space>
            <Title level={5} className="!m-0">
              {t('members.title', { count: members.length })}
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
              {t('members.addButton')}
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
