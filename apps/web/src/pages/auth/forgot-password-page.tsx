import { useState } from 'react';
import { Link } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, Mail, Send } from 'lucide-react';
import { useForm } from 'react-hook-form';
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from '@devpulse/shared-validation';
import { extractApiErrorMessage, forgotPasswordApi } from '../../apis';
import { Button, Form, FormField, Input, Text, toast } from '../../components/ui';
import { ROUTES } from '../../configs';
import { useTranslation } from '../../hooks';
import { AuthLayout } from '../../layouts';

export function ForgotPasswordPage() {
  const { t } = useTranslation('auth');
  const [sentEmail, setSentEmail] = useState<string | null>(null);

  const { control, handleSubmit } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const mutation = useMutation({
    mutationFn: (payload: ForgotPasswordInput) => forgotPasswordApi(payload),
    onSuccess: (_, variables) => {
      setSentEmail(variables.email);
    },
    onError: (error) => {
      toast.error(extractApiErrorMessage(error, t('forgotPassword.toastFailed')));
    },
  });

  const onSubmit = handleSubmit((values) => {
    mutation.mutate(values);
  });

  return (
    <AuthLayout title={t('forgotPassword.title')} subtitle={t('forgotPassword.subtitle')}>
      {sentEmail ? (
        <div className="space-y-4 py-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success/10 text-success">
            <CheckCircle2 size={24} />
          </div>
          <div className="text-base font-semibold text-base">
            {t('forgotPassword.sentTitle')}
          </div>
          <Text type="secondary" className="block text-sm leading-relaxed">
            {t('forgotPassword.sentDescription', { email: sentEmail })}
          </Text>
          <Link to={ROUTES.LOGIN} className="block pt-2">
            <Button type="primary" size="large" block icon={<ArrowLeft size={15} />}>
              {t('forgotPassword.backToLogin')}
            </Button>
          </Link>
        </div>
      ) : (
        <>
          <Form layout="vertical" onSubmitCapture={(e) => void onSubmit(e)}>
            <FormField
              control={control}
              name="email"
              label={t('forgotPassword.email')}
              render={(field) => (
                <Input
                  {...field}
                  size="large"
                  prefix={<Mail size={16} className="text-muted" />}
                  placeholder={t('forgotPassword.emailPlaceholder')}
                  autoComplete="email"
                />
              )}
            />

            <Button
              type="primary"
              htmlType="submit"
              size="large"
              block
              loading={mutation.isPending}
              icon={<Send size={15} />}
              className="mt-2"
            >
              {t('forgotPassword.submitButton')}
            </Button>
          </Form>

          <div className="mt-5 text-center">
            <Link
              to={ROUTES.LOGIN}
              className="inline-flex items-center gap-1.5 text-sm text-secondary hover:text-primary"
            >
              <ArrowLeft size={14} />
              <span>{t('forgotPassword.backToLogin')}</span>
            </Link>
          </div>
        </>
      )}
    </AuthLayout>
  );
}
