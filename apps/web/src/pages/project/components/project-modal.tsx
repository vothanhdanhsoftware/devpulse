import { useEffect, type ReactElement } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import {
  createProjectSchema,
  type CreateProjectInput,
} from '@devpulse/shared-validation';
import { extractApiErrorMessage } from '../../../apis';
import {
  Alert,
  Form,
  FormField,
  Input,
  Modal,
  TextArea,
  toast,
} from '../../../components/ui';
import {
  useCreateProjectMutation,
  useTranslation,
  useUpdateProjectMutation,
} from '../../../hooks';
import type { ProjectModalProps } from './project-components.types';

export function ProjectModal({
  open,
  mode,
  initialProject,
  workspaceId,
  onClose,
}: ProjectModalProps): ReactElement {
  const { t } = useTranslation(['project', 'common']);
  const createMutation = useCreateProjectMutation(workspaceId);
  const updateMutation = useUpdateProjectMutation(workspaceId);

  const form = useForm<CreateProjectInput>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: { name: '', description: undefined },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        name: mode === 'edit' ? (initialProject?.name ?? '') : '',
        description:
          mode === 'edit' ? (initialProject?.description ?? undefined) : undefined,
      });
    }
  }, [open, mode, initialProject, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      if (mode === 'create') {
        const created = await createMutation.mutateAsync(values);
        toast.success(t('toast.createSuccess', { name: created.name }));
      } else if (initialProject) {
        await updateMutation.mutateAsync({
          projectId: initialProject.id,
          payload: values,
        });
        toast.success(t('toast.updateSuccess'));
      }
      onClose();
    } catch (error) {
      const fallback =
        mode === 'create' ? t('toast.createFailed') : t('toast.updateFailed');
      toast.error(extractApiErrorMessage(error, fallback));
    }
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Modal
      title={mode === 'create' ? t('modal.createTitle') : t('modal.editTitle')}
      open={open}
      onCancel={onClose}
      onOk={() => void onSubmit()}
      confirmLoading={isPending}
      okText={mode === 'create' ? t('createButton') : t('common:actions.save')}
      okButtonProps={mode === 'create' ? { icon: <Plus size={14} /> } : undefined}
      cancelText={t('common:actions.cancel')}
    >
      {mode === 'create' && (
        <Alert
          type="info"
          showIcon
          message={t('modal.defaultEnvNote')}
          className="mb-4"
        />
      )}
      <Form layout="vertical" onSubmitCapture={(e) => void onSubmit(e)}>
        <FormField
          control={form.control}
          name="name"
          label={t('modal.nameLabel')}
          render={(field) => (
            <Input {...field} placeholder={t('modal.namePlaceholder')} />
          )}
        />
        <FormField
          control={form.control}
          name="description"
          label={t('modal.descriptionLabel')}
          render={(field) => (
            <TextArea
              name={field.name}
              ref={field.ref}
              onBlur={field.onBlur}
              value={field.value ?? ''}
              onChange={(e) => field.onChange(e.target.value || undefined)}
              rows={3}
              placeholder={t('modal.descriptionPlaceholder')}
            />
          )}
        />
      </Form>
    </Modal>
  );
}
