import { useEffect, type ReactElement } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  updateWorkspaceSchema,
  type UpdateWorkspaceInput,
} from '@devpulse/shared-validation';
import { extractApiErrorMessage } from '../../../apis';
import { Form, FormField, Input, Modal, toast } from '../../../components/ui';
import { useTranslation, useUpdateWorkspaceMutation } from '../../../hooks';
import type { WorkspaceRenameModalProps } from './workspace-components.types';

export function WorkspaceRenameModal({
  open,
  workspaceId,
  currentName,
  onClose,
}: WorkspaceRenameModalProps): ReactElement {
  const { t } = useTranslation(['workspace', 'common']);
  const updateWorkspaceMutation = useUpdateWorkspaceMutation(workspaceId);

  const form = useForm<UpdateWorkspaceInput>({
    resolver: zodResolver(updateWorkspaceSchema),
    defaultValues: { name: currentName },
  });

  useEffect(() => {
    if (open) {
      form.reset({ name: currentName });
    }
  }, [open, currentName, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await updateWorkspaceMutation.mutateAsync(values);
      toast.success(t('rename.toastSuccess'));
      onClose();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('rename.toastFailed')));
    }
  });

  return (
    <Modal
      title={t('rename.modalTitle')}
      open={open}
      onCancel={onClose}
      onOk={() => void onSubmit()}
      confirmLoading={updateWorkspaceMutation.isPending}
      okText={t('common:actions.save')}
      cancelText={t('common:actions.cancel')}
    >
      <Form layout="vertical" onSubmitCapture={(e) => void onSubmit(e)}>
        <FormField
          control={form.control}
          name="name"
          label={t('rename.newNameLabel')}
          render={(field) => <Input {...field} />}
        />
      </Form>
    </Modal>
  );
}
