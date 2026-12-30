import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { refreshSessionApi } from '../../apis';
import { Spin, Text, toast } from '../../components/ui';
import { ROUTES, STORAGE_KEYS } from '../../configs';
import { useAuth, useTranslation } from '../../hooks';

export function GithubCallbackPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { refreshAccount } = useAuth();
  const { t } = useTranslation('auth');
  const ranRef = useRef(false);

  useEffect(() => {
    if (ranRef.current) {
      return;
    }
    ranRef.current = true;

    const rawRedirect = searchParams.get('redirect');
    const safeRedirect =
      rawRedirect && rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
        ? rawRedirect
        : ROUTES.DASHBOARD;

    const completeLogin = async () => {
      try {
        const session = await refreshSessionApi();
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, session.accessToken);
        await refreshAccount();
        toast.success(t('oauth.githubSuccess'));
        navigate(safeRedirect, { replace: true });
      } catch {
        toast.error(t('oauth.errors.github_failed'));
        navigate(ROUTES.LOGIN, { replace: true });
      }
    };

    void completeLogin();
  }, [navigate, refreshAccount, searchParams, t]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-layout p-6">
      <Spin size="large" />
      <Text type="secondary">{t('oauth.githubLoading')}</Text>
    </div>
  );
}
