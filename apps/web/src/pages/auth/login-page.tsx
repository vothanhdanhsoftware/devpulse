import { Link, useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Lock, Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { loginSchema, type LoginInput } from '@devpulse/shared-validation';
import { extractApiErrorMessage } from '../../apis';
import {
  Alert,
  Button,
  Form,
  FormField,
  Input,
  PasswordInput,
  Text,
  toast,
} from '../../components/ui';
import { ROUTES } from '../../configs';
import { useAuth, useLocale } from '../../hooks';
import { AuthLayout } from '../../layouts';

export function LoginPage() {
  const { login } = useAuth();
  const { t } = useLocale();
  const navigate = useNavigate();

  const { control, handleSubmit } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const loginMutation = useMutation({
    mutationFn: (payload: LoginInput) => login(payload),
    onSuccess: () => {
      toast.success(t('auth.login.success'));
      navigate(ROUTES.DASHBOARD, { replace: true });
    },
  });

  const onSubmit = handleSubmit((values) => {
    loginMutation.mutate(values);
  });

  const errorMsg = loginMutation.error
    ? extractApiErrorMessage(loginMutation.error, t('auth.login.failed'))
    : null;

  return (
    <AuthLayout title={t('auth.login.title')} subtitle={t('auth.login.subtitle')}>
      {errorMsg && <Alert type="error" showIcon message={errorMsg} className="mb-4" />}

      <Form layout="vertical" onSubmitCapture={(e) => void onSubmit(e)}>
        <FormField
          control={control}
          name="email"
          label={t('auth.field.email')}
          render={(field) => (
            <Input
              {...field}
              size="large"
              prefix={<Mail size={16} className="text-muted" />}
              placeholder={t('auth.field.emailPlaceholder')}
              autoComplete="email"
            />
          )}
        />

        <FormField
          control={control}
          name="password"
          label={t('auth.field.password')}
          render={(field) => (
            <PasswordInput
              {...field}
              size="large"
              prefix={<Lock size={16} className="text-muted" />}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          )}
        />

        <Button
          type="primary"
          htmlType="submit"
          size="large"
          block
          loading={loginMutation.isPending}
          className="mt-2"
        >
          {t('auth.login.submit')}
        </Button>
      </Form>

      <div className="mt-5 text-center">
        <Text type="secondary">
          {t('auth.login.noAccount')}{' '}
          <Link to={ROUTES.REGISTER}>{t('auth.login.registerLink')}</Link>
        </Text>
      </div>
    </AuthLayout>
  );
}
