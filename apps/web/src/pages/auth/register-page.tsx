import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Building2, Lock, Mail, User } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { registerSchema, type RegisterInput } from '@devpulse/shared-validation';
import { extractApiErrorMessage } from '../../apis';
import {
  Button,
  Form,
  FormField,
  Input,
  PasswordInput,
  Text,
  toast,
} from '../../components/ui';
import { ROUTES } from '../../configs';
import { useAuth, useTranslation } from '../../hooks';
import { AuthLayout } from '../../layouts';

export function RegisterPage() {
  const { register } = useAuth();
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get('redirect');
  const safeRedirect =
    rawRedirect && rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
      ? rawRedirect
      : ROUTES.DASHBOARD;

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
      toast.success(t('register.toastSuccess'));
      navigate(safeRedirect, { replace: true });
    },
    onError: (error) => {
      toast.error(extractApiErrorMessage(error, t('register.toastFailed')));
    },
  });

  const onSubmit = handleSubmit((values) => {
    registerMutation.mutate(values);
  });

  return (
    <AuthLayout title={t('register.title')} subtitle={t('register.subtitle')}>
      <Form layout="vertical" onSubmitCapture={(e) => void onSubmit(e)}>
        <FormField
          control={control}
          name="fullName"
          label={t('register.fullName')}
          render={(field) => (
            <Input
              {...field}
              size="large"
              prefix={<User size={16} className="text-muted" />}
              placeholder={t('register.fullNamePlaceholder')}
              autoComplete="name"
            />
          )}
        />

        <FormField
          control={control}
          name="email"
          label={t('register.email')}
          render={(field) => (
            <Input
              {...field}
              size="large"
              prefix={<Mail size={16} className="text-muted" />}
              placeholder={t('register.emailPlaceholder')}
              autoComplete="email"
            />
          )}
        />

        <FormField
          control={control}
          name="password"
          label={t('register.password')}
          render={(field) => (
            <PasswordInput
              {...field}
              size="large"
              prefix={<Lock size={16} className="text-muted" />}
              placeholder={t('register.passwordPlaceholder')}
              autoComplete="new-password"
            />
          )}
        />

        <FormField
          control={control}
          name="workspaceName"
          label={t('register.workspaceName')}
          render={(field) => (
            <Input
              name={field.name}
              ref={field.ref}
              onBlur={field.onBlur}
              value={field.value ?? ''}
              onChange={(e) => field.onChange(e.target.value || undefined)}
              size="large"
              prefix={<Building2 size={16} className="text-muted" />}
              placeholder={t('register.workspaceNamePlaceholder')}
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
          {t('register.submitButton')}
        </Button>
      </Form>

      <div className="mt-5 text-center">
        <Text type="secondary">
          {t('register.hasAccount')}{' '}
          <Link
            to={
              rawRedirect
                ? `${ROUTES.LOGIN}?redirect=${encodeURIComponent(rawRedirect)}`
                : ROUTES.LOGIN
            }
          >
            {t('register.loginLink')}
          </Link>
        </Text>
      </div>
    </AuthLayout>
  );
}
