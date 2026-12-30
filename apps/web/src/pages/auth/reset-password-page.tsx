import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { ArrowLeft, KeyRound, Lock } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { extractApiErrorMessage, resetPasswordApi } from '../../apis';
import {
  Alert,
  Button,
  Form,
  FormField,
  PasswordInput,
  toast,
} from '../../components/ui';
import { ROUTES } from '../../configs';
import { useTranslation } from '../../hooks';
import { AuthLayout } from '../../layouts';

const resetPasswordFormSchema = z
  .object({
    newPassword: z.string().min(8).max(128),
    confirmPassword: z.string().min(8).max(128),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'PASSWORD_MISMATCH',
  });

type ResetPasswordFormValues = z.infer<typeof resetPasswordFormSchema>;

export function ResetPasswordPage() {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() ?? '';

  const { control, handleSubmit } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: {
      newPassword: '',
      confirmPassword: '',
    },
  });

  const mutation = useMutation({
    mutationFn: (values: ResetPasswordFormValues) =>
      resetPasswordApi({ token, newPassword: values.newPassword }),
    onSuccess: () => {
      toast.success(t('resetPassword.toastSuccess'));
      navigate(ROUTES.LOGIN, { replace: true });
    },
    onError: (error) => {
      toast.error(extractApiErrorMessage(error, t('resetPassword.toastFailed')));
    },
  });

  const onSubmit = handleSubmit((values) => {
    mutation.mutate(values);
  });

  return (
    <AuthLayout title={t('resetPassword.title')} subtitle={t('resetPassword.subtitle')}>
      {!token ? (
        <div className="space-y-4">
          <Alert type="error" showIcon message={t('resetPassword.missingToken')} />
          <Link to={ROUTES.FORGOT_PASSWORD} className="block">
            <Button type="primary" size="large" block>
              {t('forgotPassword.submitButton')}
            </Button>
          </Link>
        </div>
      ) : (
        <Form layout="vertical" onSubmitCapture={(e) => void onSubmit(e)}>
          <FormField
            control={control}
            name="newPassword"
            label={t('resetPassword.newPassword')}
            render={(field) => (
              <PasswordInput
                {...field}
                size="large"
                prefix={<Lock size={16} className="text-muted" />}
                placeholder={t('resetPassword.newPasswordPlaceholder')}
                autoComplete="new-password"
              />
            )}
          />

          <FormField
            control={control}
            name="confirmPassword"
            label={t('resetPassword.confirmPassword')}
            render={(field) => (
              <PasswordInput
                {...field}
                size="large"
                prefix={<KeyRound size={16} className="text-muted" />}
                placeholder={t('resetPassword.confirmPasswordPlaceholder')}
                autoComplete="new-password"
              />
            )}
          />

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={mutation.isPending}
            icon={<KeyRound size={15} />}
            className="mt-2"
          >
            {t('resetPassword.submitButton')}
          </Button>
        </Form>
      )}

      <div className="mt-5 text-center">
        <Link
          to={ROUTES.LOGIN}
          className="inline-flex items-center gap-1.5 text-sm text-secondary hover:text-primary"
        >
          <ArrowLeft size={14} />
          <span>{t('resetPassword.backToLogin')}</span>
        </Link>
      </div>
    </AuthLayout>
  );
}
