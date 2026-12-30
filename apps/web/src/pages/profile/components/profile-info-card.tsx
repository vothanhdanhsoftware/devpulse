import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Mail, Save, User } from 'lucide-react';
import { useForm } from 'react-hook-form';
import {
  updateProfileSchema,
  type UpdateProfileInput,
} from '@devpulse/shared-validation';
import { extractApiErrorMessage, updateProfileApi } from '../../../apis';
import {
  Button,
  Card,
  Form,
  FormField,
  Input,
  Text,
  toast,
} from '../../../components/ui';
import { useTranslation } from '../../../hooks';
import type { ProfileInfoCardProps } from './profile-components.types';

export function ProfileInfoCard({ user, onUpdated }: ProfileInfoCardProps) {
  const { t } = useTranslation('auth');

  const { control, handleSubmit, reset } = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      fullName: user.fullName,
    },
  });

  useEffect(() => {
    reset({ fullName: user.fullName });
  }, [user.fullName, reset]);

  const mutation = useMutation({
    mutationFn: (payload: UpdateProfileInput) => updateProfileApi(payload),
    onSuccess: async () => {
      await onUpdated();
      toast.success(t('profile.info.toastSuccess'));
    },
    onError: (error) => {
      toast.error(extractApiErrorMessage(error, t('profile.info.toastFailed')));
    },
  });

  const onSubmit = handleSubmit((values) => {
    mutation.mutate(values);
  });

  return (
    <Card
      className="h-full !rounded-xl border border-solid border-border"
      title={
        <div>
          <div className="text-base font-semibold text-base">
            {t('profile.info.title')}
          </div>
          <Text type="secondary" className="text-xs font-normal">
            {t('profile.info.subtitle')}
          </Text>
        </div>
      }
    >
      <Form layout="vertical" onSubmitCapture={(e) => void onSubmit(e)}>
        <FormField
          control={control}
          name="fullName"
          label={t('profile.info.fullName')}
          render={(field) => (
            <Input
              {...field}
              size="large"
              prefix={<User size={15} className="text-muted" />}
              placeholder={t('profile.info.fullNamePlaceholder')}
            />
          )}
        />

        <div className="mb-5">
          <div className="mb-1.5 text-sm font-medium text-base">
            {t('profile.info.email')}
          </div>
          <Input
            size="large"
            value={user.email}
            disabled
            prefix={<Mail size={15} className="text-muted" />}
          />
          <Text type="secondary" className="mt-1 block text-xs">
            {t('profile.info.emailHint')}
          </Text>
        </div>

        <Button
          type="primary"
          htmlType="submit"
          loading={mutation.isPending}
          icon={<Save size={15} />}
        >
          {t('profile.info.saveButton')}
        </Button>
      </Form>
    </Card>
  );
}
