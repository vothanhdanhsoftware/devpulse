import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Github, KeyRound, Lock } from 'lucide-react';
import { useForm } from 'react-hook-form';
import {
  changePasswordSchema,
  type ChangePasswordInput,
} from '@devpulse/shared-validation';
import { changePasswordApi, extractApiErrorMessage } from '../../../apis';
import {
  Button,
  Card,
  Form,
  FormField,
  PasswordInput,
  Tag,
  Text,
  toast,
} from '../../../components/ui';
import { useTranslation } from '../../../hooks';
import type { ProfileSecurityCardProps } from './profile-components.types';

export function ProfileSecurityCard({ user, onUpdated }: ProfileSecurityCardProps) {
  const { t } = useTranslation('auth');
  const hasPassword = user.hasPassword ?? true;

  const { control, handleSubmit, reset } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
    },
  });

  const mutation = useMutation({
    mutationFn: (payload: ChangePasswordInput) => changePasswordApi(payload),
    onSuccess: async () => {
      reset({ currentPassword: '', newPassword: '' });
      await onUpdated();
      toast.success(t('profile.security.toastSuccess'));
    },
    onError: (error) => {
      toast.error(extractApiErrorMessage(error, t('profile.security.toastFailed')));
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
            {t('profile.security.title')}
          </div>
          <Text type="secondary" className="text-xs font-normal">
            {t('profile.security.subtitle')}
          </Text>
        </div>
      }
    >
      <div className="mb-5 flex items-center justify-between rounded-lg border border-solid border-border bg-layout px-3.5 py-2.5">
        <div className="flex items-center gap-2.5">
          <Github size={16} className="text-base" />
          <span className="text-sm font-medium text-base">
            {t('profile.security.githubStatusLabel')}
          </span>
        </div>
        <Tag color={user.hasGithub ? 'success' : 'default'} className="!m-0">
          {user.hasGithub
            ? t('profile.security.connected')
            : t('profile.security.notConnected')}
        </Tag>
      </div>

      <Form layout="vertical" onSubmitCapture={(e) => void onSubmit(e)}>
        {hasPassword && (
          <FormField
            control={control}
            name="currentPassword"
            label={t('profile.security.currentPassword')}
            render={(field) => (
              <PasswordInput
                {...field}
                value={field.value ?? ''}
                size="large"
                prefix={<Lock size={15} className="text-muted" />}
                placeholder={t('profile.security.currentPasswordPlaceholder')}
                autoComplete="current-password"
              />
            )}
          />
        )}

        <FormField
          control={control}
          name="newPassword"
          label={t('profile.security.newPassword')}
          render={(field) => (
            <PasswordInput
              {...field}
              size="large"
              prefix={<KeyRound size={15} className="text-muted" />}
              placeholder={t('profile.security.newPasswordPlaceholder')}
              autoComplete="new-password"
            />
          )}
        />

        <Button
          type="primary"
          htmlType="submit"
          loading={mutation.isPending}
          icon={<KeyRound size={15} />}
        >
          {hasPassword
            ? t('profile.security.changePasswordButton')
            : t('profile.security.setPasswordButton')}
        </Button>
      </Form>
    </Card>
  );
}
