import type { ReactElement } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, Building2, Home, LogIn, UserPlus } from 'lucide-react';
import { extractApiErrorMessage } from '../../apis';
import { Button, Card, Space, Spin, Tag, Text, Title, toast } from '../../components/ui';
import { ROUTES, TAG_COLORS } from '../../configs';
import {
  useAcceptWorkspaceInviteMutation,
  useAuth,
  useLocale,
  useTranslation,
  useWorkspaceInvitePreviewQuery,
} from '../../hooks';

export function AcceptInvitePage(): ReactElement {
  const { token } = useParams<{ token: string }>();
  const { isAuthenticated, selectWorkspace } = useAuth();
  const { locale } = useLocale();
  const { t } = useTranslation('workspace');
  const navigate = useNavigate();

  const previewQuery = useWorkspaceInvitePreviewQuery(token);
  const acceptMutation = useAcceptWorkspaceInviteMutation();

  const redirectPath = token ? `/invite/${token}` : ROUTES.DASHBOARD;

  const handleAccept = async () => {
    if (!token) return;
    try {
      const result = await acceptMutation.mutateAsync(token);
      selectWorkspace(result.workspaceId);
      toast.success(
        result.alreadyMember
          ? t('invites.toast.alreadyMember', { name: result.workspaceName })
          : t('invites.toast.acceptSuccess', { name: result.workspaceName }),
      );
      navigate(ROUTES.DASHBOARD, { replace: true });
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('invites.toast.acceptFailed')));
    }
  };

  if (previewQuery.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-layout p-6">
        <Spin size="large" />
      </div>
    );
  }

  const preview = previewQuery.data;
  const isValid = Boolean(preview?.isValid && preview.workspaceName && preview.role);

  return (
    <div className="flex min-h-screen items-center justify-center bg-layout p-6">
      <Card className="w-full max-w-md !rounded-2xl border border-solid border-border text-center">
        {isValid && preview?.role ? (
          <>
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-layout text-primary">
              <Building2 size={28} />
            </div>

            <Text
              type="secondary"
              className="text-xs font-semibold uppercase tracking-wide"
            >
              {t('invites.acceptPage.title')}
            </Text>

            <Title level={3} className="!mb-2 !mt-1">
              {preview.workspaceName}
            </Title>

            <div className="flex items-center justify-center gap-2">
              <Text type="secondary" className="text-sm">
                {t('invites.acceptPage.subtitle')}
              </Text>
              <Tag color={TAG_COLORS.role[preview.role]} className="!m-0">
                {preview.role}
              </Tag>
            </div>

            {preview.expiresAt && (
              <Text type="secondary" className="mt-3 block text-xs">
                {t('invites.acceptPage.expiresAt', {
                  date: new Date(preview.expiresAt).toLocaleString(
                    locale === 'en' ? 'en-US' : 'vi-VN',
                  ),
                })}
              </Text>
            )}

            <div className="mt-6">
              {isAuthenticated ? (
                <Button
                  type="primary"
                  size="large"
                  block
                  icon={<UserPlus size={16} />}
                  loading={acceptMutation.isPending}
                  onClick={() => void handleAccept()}
                >
                  {t('invites.acceptPage.joinButton')}
                </Button>
              ) : (
                <Space direction="vertical" size={10} className="w-full">
                  <Button
                    type="primary"
                    size="large"
                    block
                    icon={<LogIn size={16} />}
                    onClick={() =>
                      navigate(
                        `${ROUTES.LOGIN}?redirect=${encodeURIComponent(redirectPath)}`,
                      )
                    }
                  >
                    {t('invites.acceptPage.loginToJoin')}
                  </Button>
                  <Button
                    size="large"
                    block
                    icon={<UserPlus size={16} />}
                    onClick={() =>
                      navigate(
                        `${ROUTES.REGISTER}?redirect=${encodeURIComponent(redirectPath)}`,
                      )
                    }
                  >
                    {t('invites.acceptPage.registerToJoin')}
                  </Button>
                </Space>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-layout text-error">
              <AlertTriangle size={28} />
            </div>

            <Title level={4} className="!mb-2 !mt-0">
              {t('invites.acceptPage.invalidTitle')}
            </Title>

            <Text type="secondary" className="block text-sm">
              {t(`invites.acceptPage.invalidReasons.${preview?.reason ?? 'NOT_FOUND'}`)}
            </Text>

            <Button
              type="primary"
              icon={<Home size={15} />}
              className="mt-6"
              onClick={() => navigate(ROUTES.DASHBOARD, { replace: true })}
            >
              {t('invites.acceptPage.backHome')}
            </Button>
          </>
        )}
      </Card>
    </div>
  );
}
