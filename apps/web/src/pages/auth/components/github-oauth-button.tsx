import { Github } from 'lucide-react';
import { Button } from '../../../components/ui';
import { ENV } from '../../../configs';
import { useTranslation } from '../../../hooks';
import type { GithubOAuthButtonProps } from './auth-components.types';

export function GithubOAuthButton({ redirect }: GithubOAuthButtonProps) {
  const { t } = useTranslation('auth');

  const handleClick = () => {
    const base = ENV.API_BASE_URL.replace(/\/$/, '');
    const query =
      redirect && redirect.startsWith('/') && !redirect.startsWith('//')
        ? `?redirect=${encodeURIComponent(redirect)}`
        : '';
    window.location.href = `${base}/auth/github${query}`;
  };

  return (
    <div className="mt-4">
      <div className="relative my-4 flex items-center">
        <div className="flex-grow border-0 border-t border-solid border-border" />
        <span className="mx-3 text-xs uppercase text-muted">{t('oauth.orDivider')}</span>
        <div className="flex-grow border-0 border-t border-solid border-border" />
      </div>

      <Button
        size="large"
        block
        icon={<Github size={16} />}
        onClick={handleClick}
        className="font-medium"
      >
        {t('oauth.continueWithGithub')}
      </Button>
    </div>
  );
}
