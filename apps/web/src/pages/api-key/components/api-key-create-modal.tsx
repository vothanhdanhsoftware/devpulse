import { useState, type ReactElement } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { createApiKeySchema, type CreateApiKeyInput } from '@devpulse/shared-validation';
import { extractApiErrorMessage } from '../../../apis';
import { Form, FormField, Input, Modal, Select, toast } from '../../../components/ui';
import {
  useCreateApiKeyMutation,
  useProjectDetailQuery,
  useTranslation,
} from '../../../hooks';
import type { ApiKeyCreateModalProps } from './api-key-components.types';

export function ApiKeyCreateModal({
  open,
  workspaceId,
  projects,
  onClose,
  onCreated,
}: ApiKeyCreateModalProps): ReactElement {
  const { t } = useTranslation(['apiKey', 'common']);
  const [selectedProjectId, setSelectedProjectId] = useState<string | undefined>(
    undefined,
  );

  const projectDetailQuery = useProjectDetailQuery(workspaceId, selectedProjectId);
  const createKeyMutation = useCreateApiKeyMutation(workspaceId);

  const form = useForm<CreateApiKeyInput>({
    resolver: zodResolver(createApiKeySchema),
    defaultValues: { name: '', environmentId: '' },
  });

  const environments = projectDetailQuery.data?.environments ?? [];

  const handleClose = () => {
    form.reset({ name: '', environmentId: '' });
    setSelectedProjectId(undefined);
    onClose();
  };

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      const created = await createKeyMutation.mutateAsync(values);
      toast.success(t('toast.createSuccess'));
      handleClose();
      onCreated(created.plainKey);
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('toast.createFailed')));
    }
  });

  return (
    <Modal
      title={t('createModal.title')}
      open={open}
      onCancel={handleClose}
      onOk={() => void onSubmit()}
      confirmLoading={createKeyMutation.isPending}
      okText={t('createModal.submitButton')}
      okButtonProps={{ icon: <Plus size={14} /> }}
      cancelText={t('common:actions.cancel')}
    >
      <Form layout="vertical" onSubmitCapture={(e) => void onSubmit(e)}>
        <FormField
          control={form.control}
          name="name"
          label={t('createModal.nameLabel')}
          render={(field) => (
            <Input {...field} placeholder={t('createModal.namePlaceholder')} />
          )}
        />

        <div className="mb-4">
          <div className="mb-2 text-sm text-base">{t('createModal.projectLabel')}</div>
          <Select<string>
            className="w-full"
            placeholder={t('createModal.projectPlaceholder')}
            value={selectedProjectId}
            onChange={(val) => {
              setSelectedProjectId(val);
              form.setValue('environmentId', '');
            }}
            options={projects.map((p) => ({ value: p.id, label: p.name }))}
          />
        </div>

        <FormField
          control={form.control}
          name="environmentId"
          label={t('createModal.environmentLabel')}
          render={(field) => (
            <Select<string>
              className="w-full"
              disabled={!selectedProjectId}
              loading={projectDetailQuery.isLoading}
              placeholder={t('createModal.environmentPlaceholder')}
              value={field.value || undefined}
              onChange={field.onChange}
              onBlur={field.onBlur}
              options={environments.map((env) => ({
                value: env.id,
                label: `${env.name} (${env.type})`,
              }))}
            />
          )}
        />
      </Form>
    </Modal>
  );
}
