import { useEffect, useState, type ReactElement } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { NOTIFICATION_CHANNEL_TYPES } from '@devpulse/shared-constants';
import type { NotificationChannelType } from '@devpulse/shared-types';
import {
  createNotificationChannelSchema,
  type CreateNotificationChannelInput,
} from '@devpulse/shared-validation';
import { extractApiErrorMessage } from '../../../apis';
import { Form, FormField, Input, Modal, Select, toast } from '../../../components/ui';
import { useCreateNotificationChannelMutation, useTranslation } from '../../../hooks';
import type { NotificationChannelModalProps } from './alert-components.types';

const channelFormSchema = z.object({
  name: z.string().trim().min(2).max(80),
  type: z.enum(NOTIFICATION_CHANNEL_TYPES),
  botToken: z.string().optional(),
  chatId: z.string().optional(),
  recipientsText: z.string().optional(),
  url: z.string().optional(),
  secret: z.string().optional(),
});

type ChannelFormValues = z.infer<typeof channelFormSchema>;

export function NotificationChannelModal({
  open,
  workspaceId,
  onClose,
}: NotificationChannelModalProps): ReactElement {
  const { t } = useTranslation(['alert', 'common']);
  const createMutation = useCreateNotificationChannelMutation(workspaceId);
  const [selectedType, setSelectedType] = useState<NotificationChannelType>('TELEGRAM');

  const form = useForm<ChannelFormValues>({
    resolver: zodResolver(channelFormSchema),
    defaultValues: {
      name: '',
      type: 'TELEGRAM',
      botToken: '',
      chatId: '',
      recipientsText: '',
      url: '',
      secret: '',
    },
  });

  useEffect(() => {
    if (open) {
      setSelectedType('TELEGRAM');
      form.reset({
        name: '',
        type: 'TELEGRAM',
        botToken: '',
        chatId: '',
        recipientsText: '',
        url: '',
        secret: '',
      });
    }
  }, [open, form]);

  const typeOptions: Array<{ value: NotificationChannelType; label: string }> =
    NOTIFICATION_CHANNEL_TYPES.map((type) => ({
      value: type,
      label: t(`channelTypes.${type}`),
    }));

  const onSubmit = form.handleSubmit(async (values) => {
    let rawPayload: unknown;
    if (values.type === 'TELEGRAM') {
      rawPayload = {
        name: values.name,
        type: 'TELEGRAM',
        botToken: values.botToken ?? '',
        chatId: values.chatId ?? '',
      };
    } else if (values.type === 'EMAIL') {
      const recipients = (values.recipientsText ?? '')
        .split(',')
        .map((email) => email.trim())
        .filter(Boolean);
      rawPayload = {
        name: values.name,
        type: 'EMAIL',
        recipients,
      };
    } else {
      rawPayload = {
        name: values.name,
        type: 'WEBHOOK',
        url: values.url ?? '',
        secret: values.secret?.trim() || undefined,
      };
    }

    const parsed = createNotificationChannelSchema.safeParse(rawPayload);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? t('toast.channelCreateFailed'));
      return;
    }

    try {
      const created = await createMutation.mutateAsync(
        parsed.data as CreateNotificationChannelInput,
      );
      toast.success(t('toast.channelCreated', { name: created.name }));
      onClose();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('toast.channelCreateFailed')));
    }
  });

  return (
    <Modal
      title={t('channelModal.title')}
      open={open}
      onCancel={onClose}
      onOk={() => void onSubmit()}
      confirmLoading={createMutation.isPending}
      okText={t('createChannelButton')}
      cancelText={t('common:actions.cancel')}
    >
      <Form layout="vertical" onSubmitCapture={(e) => void onSubmit(e)}>
        <FormField
          control={form.control}
          name="name"
          label={t('channelModal.nameLabel')}
          render={(field) => (
            <Input {...field} placeholder={t('channelModal.namePlaceholder')} />
          )}
        />

        <FormField
          control={form.control}
          name="type"
          label={t('channelModal.typeLabel')}
          render={(field) => (
            <Select<NotificationChannelType>
              value={field.value}
              onChange={(val) => {
                field.onChange(val);
                setSelectedType(val);
              }}
              onBlur={field.onBlur}
              options={typeOptions}
              className="w-full"
            />
          )}
        />

        {selectedType === 'TELEGRAM' && (
          <>
            <FormField
              control={form.control}
              name="botToken"
              label={t('channelModal.botTokenLabel')}
              render={(field) => (
                <Input
                  {...field}
                  value={field.value ?? ''}
                  placeholder={t('channelModal.botTokenPlaceholder')}
                />
              )}
            />
            <FormField
              control={form.control}
              name="chatId"
              label={t('channelModal.chatIdLabel')}
              render={(field) => (
                <Input
                  {...field}
                  value={field.value ?? ''}
                  placeholder={t('channelModal.chatIdPlaceholder')}
                />
              )}
            />
          </>
        )}

        {selectedType === 'EMAIL' && (
          <FormField
            control={form.control}
            name="recipientsText"
            label={t('channelModal.recipientsLabel')}
            render={(field) => (
              <Input
                {...field}
                value={field.value ?? ''}
                placeholder={t('channelModal.recipientsPlaceholder')}
              />
            )}
          />
        )}

        {selectedType === 'WEBHOOK' && (
          <>
            <FormField
              control={form.control}
              name="url"
              label={t('channelModal.webhookUrlLabel')}
              render={(field) => (
                <Input
                  {...field}
                  value={field.value ?? ''}
                  placeholder={t('channelModal.webhookUrlPlaceholder')}
                />
              )}
            />
            <FormField
              control={form.control}
              name="secret"
              label={t('channelModal.webhookSecretLabel')}
              render={(field) => (
                <Input
                  {...field}
                  value={field.value ?? ''}
                  placeholder={t('channelModal.webhookSecretPlaceholder')}
                />
              )}
            />
          </>
        )}
      </Form>
    </Modal>
  );
}
