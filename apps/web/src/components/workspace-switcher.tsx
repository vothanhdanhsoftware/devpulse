import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import {
  createWorkspaceSchema,
  type CreateWorkspaceInput,
} from '@devpulse/shared-validation';
import { extractApiErrorMessage } from '../apis';
import { useAuth, useCreateWorkspaceMutation, useTranslation } from '../hooks';
import { Button, Form, FormField, Input, Modal, Select, Space, Tag, toast } from './ui';

export function WorkspaceSwitcher() {
  const { workspaces, currentWorkspace, selectWorkspace } = useAuth();
  const { t } = useTranslation(['workspace', 'common']);
  const [modalOpen, setModalOpen] = useState(false);

  const createWorkspaceMutation = useCreateWorkspaceMutation();

  const { control, handleSubmit, reset } = useForm<CreateWorkspaceInput>({
    resolver: zodResolver(createWorkspaceSchema),
    defaultValues: {
      name: '',
      slug: undefined,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const created = await createWorkspaceMutation.mutateAsync(values);
      selectWorkspace(created.id);
      toast.success(t('switcher.toastCreateSuccess', { name: created.name }));
      setModalOpen(false);
      reset();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('switcher.toastCreateFailed')));
    }
  });

  return (
    <>
      <Space size={8}>
        {/* <Building2 size={16} className="text-subtle" /> */}
        <Select<string>
          value={currentWorkspace?.id}
          onChange={selectWorkspace}
          className="min-w-[210px]"
          options={workspaces.map((ws) => ({
            value: ws.id,
            label: (
              <Space size={6}>
                <span>{ws.name}</span>
                <Tag className="!m-0 text-[11px]">{ws.role}</Tag>
              </Space>
            ),
          }))}
        />
        <Button
          size="small"
          icon={<Plus size={14} />}
          onClick={() => setModalOpen(true)}
          title={t('switcher.createModalTitle')}
        >
          {t('switcher.newButton')}
        </Button>
      </Space>

      <Modal
        title={t('switcher.createModalTitle')}
        open={modalOpen}
        onCancel={() => {
          setModalOpen(false);
          reset();
        }}
        onOk={() => void onSubmit()}
        confirmLoading={createWorkspaceMutation.isPending}
        okText={t('switcher.createButton')}
        cancelText={t('common:actions.cancel')}
      >
        <Form layout="vertical" onSubmitCapture={(e) => void onSubmit(e)}>
          <FormField
            control={control}
            name="name"
            label={t('switcher.nameLabel')}
            render={(field) => (
              <Input {...field} placeholder={t('switcher.namePlaceholder')} />
            )}
          />

          <FormField
            control={control}
            name="slug"
            label={t('switcher.slugLabel')}
            extra={t('switcher.slugHint')}
            render={(field) => (
              <Input
                name={field.name}
                ref={field.ref}
                onBlur={field.onBlur}
                value={field.value ?? ''}
                onChange={(e) => field.onChange(e.target.value || undefined)}
                placeholder={t('switcher.slugPlaceholder')}
              />
            )}
          />
        </Form>
      </Modal>
    </>
  );
}
