import { useState } from 'react';
import { App as AntdApp, Button, Form, Input, Modal, Select, Space, Tag } from 'antd';
import { Building2, Plus } from 'lucide-react';
import {
  createWorkspaceSchema,
  type CreateWorkspaceInput,
} from '@devpulse/shared-validation';
import { extractApiErrorMessage } from '../../../lib/api-client';
import { useAuth } from '../../auth/hooks/auth-context';
import { createWorkspaceApi } from '../api/workspace.api';

export function WorkspaceSwitcher() {
  const { workspaces, currentWorkspace, selectWorkspace, refreshAccount } = useAuth();
  const { message } = AntdApp.useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form] = Form.useForm<CreateWorkspaceInput>();

  const handleCreate = async (values: CreateWorkspaceInput) => {
    const cleaned: CreateWorkspaceInput = {
      name: values.name,
      slug: values.slug?.trim() || undefined,
    };
    const parsed = createWorkspaceSchema.safeParse(cleaned);
    if (!parsed.success) {
      void message.error(parsed.error.issues[0]?.message ?? 'Dữ liệu không hợp lệ');
      return;
    }

    setCreating(true);
    try {
      const created = await createWorkspaceApi(parsed.data);
      await refreshAccount();
      selectWorkspace(created.id);
      void message.success(`Đã tạo Workspace "${created.name}"`);
      setModalOpen(false);
      form.resetFields();
    } catch (error) {
      void message.error(extractApiErrorMessage(error, 'Không thể tạo Workspace'));
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <Space size={8}>
        <Building2 size={16} color="#64748b" />
        <Select
          value={currentWorkspace?.id}
          onChange={selectWorkspace}
          style={{ minWidth: 210 }}
          options={workspaces.map((ws) => ({
            value: ws.id,
            label: (
              <Space size={6}>
                <span>{ws.name}</span>
                <Tag style={{ margin: 0, fontSize: 11 }}>{ws.role}</Tag>
              </Space>
            ),
          }))}
        />
        <Button
          size="small"
          icon={<Plus size={14} />}
          onClick={() => setModalOpen(true)}
          title="Tạo Workspace mới"
        >
          Workspace
        </Button>
      </Space>

      <Modal
        title="Tạo Workspace mới"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={creating}
        okText="Tạo Workspace"
        cancelText="Hủy"
      >
        <Form<CreateWorkspaceInput>
          form={form}
          layout="vertical"
          onFinish={(vals) => void handleCreate(vals)}
          requiredMark={false}
        >
          <Form.Item
            label="Tên Workspace"
            name="name"
            rules={[
              { required: true, message: 'Vui lòng nhập tên Workspace' },
              { min: 2, message: 'Tối thiểu 2 ký tự' },
            ]}
          >
            <Input placeholder="Ví dụ: Freelance Projects" />
          </Form.Item>

          <Form.Item
            label="Slug (tùy chọn)"
            name="slug"
            extra="Để trống hệ thống sẽ tự tạo từ tên Workspace"
          >
            <Input placeholder="freelance-projects" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
