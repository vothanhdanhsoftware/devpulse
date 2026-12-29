import { useEffect, type ReactElement } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { UserPlus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import {
  addWorkspaceMemberSchema,
  type AddWorkspaceMemberInput,
} from '@devpulse/shared-validation';
import { extractApiErrorMessage } from '../../../apis';
import { Form, FormField, Input, Modal, Select, toast } from '../../../components/ui';
import { useAddWorkspaceMemberMutation, useTranslation } from '../../../hooks';
import type { WorkspaceInviteModalProps } from './workspace-components.types';

export function WorkspaceInviteModal({
  open,
  workspaceId,
  callerRole,
  onClose,
}: WorkspaceInviteModalProps): ReactElement {
  const { t } = useTranslation(['workspace', 'common']);
  const addMemberMutation = useAddWorkspaceMemberMutation(workspaceId);

  const form = useForm<AddWorkspaceMemberInput>({
    resolver: zodResolver(addWorkspaceMemberSchema),
    defaultValues: { email: '', role: 'MEMBER' },
  });

  useEffect(() => {
    if (open) {
      form.reset({ email: '', role: 'MEMBER' });
    }
  }, [open, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await addMemberMutation.mutateAsync(values);
      toast.success(t('members.toast.addSuccess'));
      onClose();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('members.toast.addFailed')));
    }
  });

  return (
    <Modal
      title={t('members.addModal.title')}
      open={open}
      onCancel={onClose}
      onOk={() => void onSubmit()}
      confirmLoading={addMemberMutation.isPending}
      okText={t('members.addButton')}
      okButtonProps={{ icon: <UserPlus size={14} /> }}
      cancelText={t('common:actions.cancel')}
    >
      <Form layout="vertical" onSubmitCapture={(e) => void onSubmit(e)}>
        <FormField
          control={form.control}
          name="email"
          label={t('members.addModal.emailLabel')}
          render={(field) => (
            <Input {...field} placeholder={t('members.addModal.emailPlaceholder')} />
          )}
        />

        <FormField
          control={form.control}
          name="role"
          label={t('members.addModal.roleLabel')}
          render={(field) => (
            <Select
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              options={[
                ...(callerRole === 'OWNER'
                  ? [{ value: 'ADMIN', label: t('members.addModal.roles.admin') }]
                  : []),
                { value: 'MEMBER', label: t('members.addModal.roles.member') },
                { value: 'VIEWER', label: t('members.addModal.roles.viewer') },
              ]}
            />
          )}
        />
      </Form>
    </Modal>
  );
}
