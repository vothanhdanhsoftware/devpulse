import { useCallback, useEffect, useState } from 'react';
import {
  App as AntdApp,
  Button,
  Card,
  Descriptions,
  Form,
  Input,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { Pencil, Trash2, UserPlus } from 'lucide-react';
import { WORKSPACE_ROLE_WEIGHT } from '@devpulse/shared-constants';
import type { WorkspaceMemberItem, WorkspaceRole } from '@devpulse/shared-types';
import {
  addWorkspaceMemberSchema,
  updateWorkspaceSchema,
  type AddWorkspaceMemberInput,
  type UpdateWorkspaceInput,
} from '@devpulse/shared-validation';
import { extractApiErrorMessage } from '../../../lib/api-client';
import { useAuth } from '../../auth/hooks/auth-context';
import {
  addWorkspaceMemberApi,
  listWorkspaceMembersApi,
  removeWorkspaceMemberApi,
  updateWorkspaceApi,
  updateWorkspaceMemberRoleApi,
} from '../api/workspace.api';

const { Title, Text } = Typography;

const ROLE_TAG_COLORS: Record<WorkspaceRole, string> = {
  OWNER: 'purple',
  ADMIN: 'blue',
  MEMBER: 'green',
  VIEWER: 'default',
};

export function WorkspaceMembersPage() {
  const { currentWorkspace, user, refreshAccount } = useAuth();
  const { message } = AntdApp.useApp();

  const [members, setMembers] = useState<WorkspaceMemberItem[]>([]);
  const [loading, setLoading] = useState(false);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [inviteForm] = Form.useForm<AddWorkspaceMemberInput>();

  const [renameOpen, setRenameOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [renameForm] = Form.useForm<UpdateWorkspaceInput>();

  const callerRole: WorkspaceRole = currentWorkspace?.role ?? 'VIEWER';
  const canManageWorkspace =
    WORKSPACE_ROLE_WEIGHT[callerRole] >= WORKSPACE_ROLE_WEIGHT.ADMIN;

  const loadMembers = useCallback(async () => {
    if (!currentWorkspace) {
      return;
    }
    setLoading(true);
    try {
      const items = await listWorkspaceMembersApi(currentWorkspace.id);
      setMembers(items);
    } catch (error) {
      void message.error(
        extractApiErrorMessage(error, 'Không thể tải danh sách thành viên'),
      );
    } finally {
      setLoading(false);
    }
  }, [currentWorkspace, message]);

  useEffect(() => {
    void loadMembers();
  }, [loadMembers]);

  const handleAddMember = async (values: AddWorkspaceMemberInput) => {
    if (!currentWorkspace) return;
    const parsed = addWorkspaceMemberSchema.safeParse(values);
    if (!parsed.success) {
      void message.error(parsed.error.issues[0]?.message ?? 'Dữ liệu không hợp lệ');
      return;
    }

    setInviting(true);
    try {
      await addWorkspaceMemberApi(currentWorkspace.id, parsed.data);
      void message.success('Đã thêm thành viên vào Workspace');
      setInviteOpen(false);
      inviteForm.resetFields();
      await loadMembers();
    } catch (error) {
      void message.error(extractApiErrorMessage(error, 'Không thể thêm thành viên'));
    } finally {
      setInviting(false);
    }
  };

  const handleRenameWorkspace = async (values: UpdateWorkspaceInput) => {
    if (!currentWorkspace) return;
    const parsed = updateWorkspaceSchema.safeParse(values);
    if (!parsed.success) {
      void message.error(parsed.error.issues[0]?.message ?? 'Tên không hợp lệ');
      return;
    }

    setRenaming(true);
    try {
      await updateWorkspaceApi(currentWorkspace.id, parsed.data);
      await refreshAccount();
      void message.success('Đã cập nhật tên Workspace');
      setRenameOpen(false);
    } catch (error) {
      void message.error(
        extractApiErrorMessage(error, 'Không thể đổi tên Workspace'),
      );
    } finally {
      setRenaming(false);
    }
  };

  const handleChangeRole = async (
    member: WorkspaceMemberItem,
    nextRole: 'ADMIN' | 'MEMBER' | 'VIEWER',
  ) => {
    if (!currentWorkspace) return;
    try {
      await updateWorkspaceMemberRoleApi(currentWorkspace.id, member.id, {
        role: nextRole,
      });
      void message.success(`Đã đổi quyền ${member.fullName} thành ${nextRole}`);
      await loadMembers();
    } catch (error) {
      void message.error(extractApiErrorMessage(error, 'Không thể đổi quyền'));
    }
  };

  const handleRemoveMember = async (member: WorkspaceMemberItem) => {
    if (!currentWorkspace) return;
    try {
      await removeWorkspaceMemberApi(currentWorkspace.id, member.id);
      void message.success(`Đã xóa ${member.fullName} khỏi Workspace`);
      await loadMembers();
    } catch (error) {
      void message.error(extractApiErrorMessage(error, 'Không thể xóa thành viên'));
    }
  };

  const canModifyTarget = (target: WorkspaceMemberItem): boolean => {
    if (!canManageWorkspace) return false;
    if (target.role === 'OWNER') return false;
    if (callerRole === 'ADMIN' && target.role === 'ADMIN') return false;
    return true;
  };

  const columns: ColumnsType<WorkspaceMemberItem> = [
    {
      title: 'Thành viên',
      key: 'user',
      render: (_, record) => (
        <div>
          <div style={{ fontWeight: 600 }}>
            {record.fullName}{' '}
            {record.userId === user?.id && (
              <Tag color="cyan" style={{ marginLeft: 6 }}>
                Bạn
              </Tag>
            )}
          </div>
          <Text type="secondary" style={{ fontSize: 13 }}>
            {record.email}
          </Text>
        </div>
      ),
    },
    {
      title: 'Quyền (Role)',
      key: 'role',
      width: 200,
      render: (_, record) => {
        if (!canModifyTarget(record)) {
          return <Tag color={ROLE_TAG_COLORS[record.role]}>{record.role}</Tag>;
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
          <Select
            size="small"
            value={record.role}
            style={{ width: 130 }}
            options={roleOptions}
            onChange={(val) =>
              void handleChangeRole(record, val as 'ADMIN' | 'MEMBER' | 'VIEWER')
            }
          />
        );
      },
    },
    {
      title: 'Ngày tham gia',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (iso: string) => new Date(iso).toLocaleDateString('vi-VN'),
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 120,
      render: (_, record) =>
        canModifyTarget(record) ? (
          <Popconfirm
            title="Xóa thành viên này khỏi Workspace?"
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
            onConfirm={() => void handleRemoveMember(record)}
          >
            <Button danger type="text" size="small" icon={<Trash2 size={15} />}>
              Xóa
            </Button>
          </Popconfirm>
        ) : null,
    },
  ];

  if (!currentWorkspace) {
    return null;
  }

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <Card
        title="Thông tin Workspace"
        extra={
          canManageWorkspace && (
            <Button
              size="small"
              icon={<Pencil size={14} />}
              onClick={() => {
                renameForm.setFieldsValue({ name: currentWorkspace.name });
                setRenameOpen(true);
              }}
            >
              Đổi tên
            </Button>
          )
        }
      >
        <Descriptions column={{ xs: 1, sm: 3 }} size="small">
          <Descriptions.Item label="Tên Workspace">
            <strong>{currentWorkspace.name}</strong>
          </Descriptions.Item>
          <Descriptions.Item label="Slug">
            <code>{currentWorkspace.slug}</code>
          </Descriptions.Item>
          <Descriptions.Item label="Quyền của bạn">
            <Tag color={ROLE_TAG_COLORS[callerRole]}>{callerRole}</Tag>
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card
        title={
          <Space>
            <Title level={5} style={{ margin: 0 }}>
              Thành viên Workspace ({members.length})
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
              Thêm thành viên
            </Button>
          )
        }
      >
        <Table<WorkspaceMemberItem>
          rowKey="id"
          columns={columns}
          dataSource={members}
          loading={loading}
          pagination={false}
        />
      </Card>

      <Modal
        title="Thêm thành viên vào Workspace"
        open={inviteOpen}
        onCancel={() => setInviteOpen(false)}
        onOk={() => inviteForm.submit()}
        confirmLoading={inviting}
        okText="Thêm thành viên"
        cancelText="Hủy"
      >
        <Form<AddWorkspaceMemberInput>
          form={inviteForm}
          layout="vertical"
          initialValues={{ role: 'MEMBER' }}
          onFinish={(vals) => void handleAddMember(vals)}
          requiredMark={false}
        >
          <Form.Item
            label="Email tài khoản DevPulse"
            name="email"
            rules={[
              { required: true, message: 'Vui lòng nhập email' },
              { type: 'email', message: 'Email không hợp lệ' },
            ]}
          >
            <Input placeholder="teammate@company.com" />
          </Form.Item>

          <Form.Item label="Phân quyền" name="role">
            <Select
              options={[
                ...(callerRole === 'OWNER'
                  ? [{ value: 'ADMIN', label: 'ADMIN – Quản lý thành viên & cấu hình' }]
                  : []),
                { value: 'MEMBER', label: 'MEMBER – Tạo/sửa Project & Monitor' },
                { value: 'VIEWER', label: 'VIEWER – Chỉ xem Dashboard & Incident' },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Đổi tên Workspace"
        open={renameOpen}
        onCancel={() => setRenameOpen(false)}
        onOk={() => renameForm.submit()}
        confirmLoading={renaming}
        okText="Lưu thay đổi"
        cancelText="Hủy"
      >
        <Form<UpdateWorkspaceInput>
          form={renameForm}
          layout="vertical"
          onFinish={(vals) => void handleRenameWorkspace(vals)}
          requiredMark={false}
        >
          <Form.Item
            label="Tên Workspace mới"
            name="name"
            rules={[
              { required: true, message: 'Vui lòng nhập tên Workspace' },
              { min: 2, message: 'Tối thiểu 2 ký tự' },
            ]}
          >
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
}
