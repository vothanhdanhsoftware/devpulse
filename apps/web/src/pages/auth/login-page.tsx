import { useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Lock, Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { loginSchema, type LoginInput } from '@devpulse/shared-validation';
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
import { GithubOAuthButton } from './components/github-oauth-button';

export function LoginPage() {
  const { login } = useAuth();
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const oauthErrorShownRef = useRef(false);
  const rawRedirect = searchParams.get('redirect');
  const safeRedirect =
    rawRedirect && rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
      ? rawRedirect
      : ROUTES.DASHBOARD;

  useEffect(() => {
    const oauthError = searchParams.get('oauthError');
    if (!oauthError || oauthErrorShownRef.current) {
      return;
    }
    oauthErrorShownRef.current = true;
    const knownKeys = [
      'github_not_configured',
      'github_cancelled',
      'github_invalid_state',
      'github_failed',
    ] as const;
    const key = knownKeys.find((item) => item === oauthError) ?? 'github_failed';
    toast.error(t(`oauth.errors.${key}`));
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('oauthError');
    setSearchParams(nextParams, { replace: true });
  }, [searchParams, setSearchParams, t]);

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
      toast.success(t('login.toastSuccess'));
      navigate(safeRedirect, { replace: true });
    },
    onError: (error) => {
      toast.error(extractApiErrorMessage(error, t('login.toastFailed')));
    },
  });

  const onSubmit = handleSubmit((values) => {
    loginMutation.mutate(values);
  });

  return (
    <AuthLayout title={t('login.title')} subtitle={t('login.subtitle')}>
      <Form layout="vertical" onSubmitCapture={(e) => void onSubmit(e)}>
        <FormField
          control={control}
          name="email"
          label={t('login.email')}
          render={(field) => (
            <Input
              {...field}
              size="large"
              prefix={<Mail size={16} className="text-muted" />}
              placeholder={t('login.emailPlaceholder')}
              autoComplete="email"
            />
          )}
        />

        <FormField
          control={control}
          name="password"
          label={t('login.password')}
          render={(field) => (
            <PasswordInput
              {...field}
              size="large"
              prefix={<Lock size={16} className="text-muted" />}
              placeholder={t('login.passwordPlaceholder')}
              autoComplete="current-password"
            />
          )}
        />

        <div className="-mt-2 mb-3 text-right">
          <Link to={ROUTES.FORGOT_PASSWORD} className="text-xs font-medium text-primary">
            {t('login.forgotPasswordLink')}
          </Link>
        </div>

        <Button
          type="primary"
          htmlType="submit"
          size="large"
          block
          loading={loginMutation.isPending}
          className="mt-2"
        >
          {t('login.submitButton')}
        </Button>
      </Form>

      <GithubOAuthButton redirect={rawRedirect} />

      <div className="mt-5 text-center">
        <Text type="secondary">
          {t('login.noAccount')}{' '}
          <Link
            to={
              rawRedirect
                ? `${ROUTES.REGISTER}?redirect=${encodeURIComponent(rawRedirect)}`
                : ROUTES.REGISTER
            }
          >
            {t('login.registerLink')}
          </Link>
        </Text>
      </div>
    </AuthLayout>
  );
}
