import { Activity } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function LandingFooter() {
  const { t } = useTranslation('landing');
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-surface py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
        <div>
          <div className="inline-flex items-center gap-2 font-bold text-base">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-inverse">
              <Activity className="h-4 w-4" />
            </span>
            <span>DevPulse</span>
          </div>
          <p className="mt-1.5 mb-0 text-xs text-secondary">{t('footer.tagline')}</p>
        </div>
        <div className="text-xs text-muted">{t('footer.copyright', { year })}</div>
      </div>
    </footer>
  );
}
