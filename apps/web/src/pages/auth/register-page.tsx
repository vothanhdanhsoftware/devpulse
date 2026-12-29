import { Link, useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Building2, Lock, Mail, User } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { registerSchema, type RegisterInput } from '@devpulse/shared-validation';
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

export function RegisterPage() {
  const { register } = useAuth();
  const { t } = useLocale();
  const navigate = useNavigate();

  const { control, handleSubmit } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      workspaceName: undefined,
    },
  });

  const registerMutation = useMutation({
    mutationFn: (payload: RegisterInput) => register(payload),
    onSuccess: () => {
      toast.success(t('auth.register.success'));
      navigate(ROUTES.DASHBOARD, { replace: true });
    },
  });

  const onSubmit = handleSubmit((values) => {
    registerMutation.mutate(values);
  });

  const errorMsg = registerMutation.error
    ? extractApiErrorMessage(registerMutation.error, t('auth.register.failed'))
    : null;

  return (
    <AuthLayout title={t('auth.register.title')} subtitle={t('auth.register.subtitle')}>
      {errorMsg && <Alert type="error" showIcon message={errorMsg} className="mb-4" />}

      <Form layout="vertical" onSubmitCapture={(e) => void onSubmit(e)}>
        <FormField
          control={control}
          name="fullName"
          label={t('auth.field.fullName')}
          render={(field) => (
            <Input
              {...field}
              size="large"
              prefix={<User size={16} className="text-muted" />}
              placeholder={t('auth.field.fullNamePlaceholder')}
              autoComplete="name"
            />
          )}
        />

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
              placeholder={t('auth.field.passwordMinPlaceholder')}
              autoComplete="new-password"
            />
          )}
        />

        <FormField
          control={control}
          name="workspaceName"
          label={t('auth.field.workspaceOptional')}
          render={(field) => (
            <Input
              name={field.name}
              ref={field.ref}
              onBlur={field.onBlur}
              value={field.value ?? ''}
              onChange={(e) => field.onChange(e.target.value || undefined)}
              size="large"
              prefix={<Building2 size={16} className="text-muted" />}
              placeholder={t('auth.field.workspacePlaceholder')}
            />
          )}
        />

        <Button
          type="primary"
          htmlType="submit"
          size="large"
          block
          loading={registerMutation.isPending}
          className="mt-2"
        >
          {t('auth.register.submit')}
        </Button>
      </Form>

      <div className="mt-5 text-center">
        <Text type="secondary">
          {t('auth.register.hasAccount')}{' '}
          <Link to={ROUTES.LOGIN}>{t('auth.register.loginLink')}</Link>
        </Text>
      </div>
    </AuthLayout>
  );
}
