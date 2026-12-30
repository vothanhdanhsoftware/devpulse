import type { ReactElement } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Compass, Home } from 'lucide-react';
import { Button, Card, Space, Text, Title } from '../../components/ui';
import { ROUTES } from '../../configs';
import { useTranslation } from '../../hooks';

export function NotFoundPage(): ReactElement {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="flex min-h-screen items-center justify-center bg-layout p-6">
      <Card className="w-full max-w-md !rounded-2xl border border-solid border-border text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-layout text-primary">
          <Compass size={28} />
        </div>

        <div className="text-5xl font-extrabold tracking-tight text-primary">404</div>

        <Title level={4} className="!mb-2 !mt-3">
          {t('notFound.title')}
        </Title>

        <Text type="secondary" className="block text-sm">
          {t('notFound.description')}
        </Text>

        <div className="mt-4">
          <code className="inline-block max-w-full truncate rounded-md bg-layout px-3 py-1 font-mono text-xs text-secondary">
            {location.pathname}
          </code>
        </div>

        <Space wrap className="mt-6 justify-center">
          <Button icon={<ArrowLeft size={15} />} onClick={() => navigate(-1)}>
            {t('notFound.backButton')}
          </Button>
          <Button
            type="primary"
            icon={<Home size={15} />}
            onClick={() => navigate(ROUTES.DASHBOARD, { replace: true })}
          >
            {t('notFound.homeButton')}
          </Button>
        </Space>
      </Card>
    </div>
  );
}
