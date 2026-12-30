import { Check, CheckCircle2, Copy, ExternalLink, Package } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Col, Row, Segmented, toast } from '../../../components/ui';
import type { SdkSnippetTab } from './landing-components.types';

const SNIPPETS: Record<SdkSnippetTab, string> = {
  nestjs: `import { Module } from '@nestjs/common';
import { DevPulseModule } from '@vothanhdanhsoftware/nestjs-sdk';

@Module({
  imports: [
    DevPulseModule.forRoot({
      apiKey: process.env.DEVPULSE_API_KEY!,
      endpoint: process.env.DEVPULSE_ENDPOINT!,
    }),
  ],
})
export class AppModule {}`,
  express: `import express from 'express';
import {
  DevPulseClient,
  createDevPulseExpressMiddleware,
  createDevPulseExpressErrorMiddleware,
} from '@vothanhdanhsoftware/node-sdk';

const app = express();
const devpulse = new DevPulseClient({
  apiKey: process.env.DEVPULSE_API_KEY!,
  endpoint: process.env.DEVPULSE_ENDPOINT!,
});

app.use(createDevPulseExpressMiddleware(devpulse));
// ...your routes...
app.use(createDevPulseExpressErrorMiddleware(devpulse));`,
  http: `curl -X POST https://devpulse.vothanhdanh.io.vn/api/ingest/batch \\
  -H "Content-Type: application/json" \\
  -H "x-devpulse-api-key: dp_live_xxxxxxxxxxxx" \\
  -d '{
    "metrics": [
      { "method": "POST", "route": "/api/orders", "statusCode": 201, "durationMs": 42 }
    ],
    "errors": [
      { "name": "TypeError", "message": "Unexpected null", "route": "/api/orders", "statusCode": 500 }
    ]
  }'`,
};

export function LandingSdkSection() {
  const { t } = useTranslation('landing');
  const [activeTab, setActiveTab] = useState<SdkSnippetTab>('nestjs');
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(SNIPPETS[activeTab]);
    setCopied(true);
    toast.success(t('sdk.copied'));
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section id="sdk" className="bg-surface py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Row gutter={[40, 32]} align="middle">
          <Col xs={24} lg={10}>
            <div className="text-xs font-bold uppercase tracking-widest text-primary">
              {t('sdk.eyebrow')}
            </div>
            <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-base sm:text-3xl">
              {t('sdk.title')}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-secondary sm:text-base">
              {t('sdk.subtitle')}
            </p>

            <div className="mt-6">
              <a
                href="https://www.npmjs.com/package/@vothanhdanhsoftware/nestjs-sdk"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-layout px-3 py-1.5 font-mono text-xs font-medium text-base transition-colors hover:text-primary no-underline"
              >
                <Package className="h-3.5 w-3.5 text-primary" />
                <span>@vothanhdanhsoftware/nestjs-sdk</span>
                <ExternalLink className="h-3 w-3 text-muted" />
              </a>
            </div>

            <ul className="mt-5 list-none space-y-3 p-0 text-sm text-secondary">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                <span>{t('sdk.points.batch')}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                <span>{t('sdk.points.normalize')}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                <span>{t('sdk.points.safe')}</span>
              </li>
            </ul>
          </Col>

          <Col xs={24} lg={14}>
            <div className="overflow-hidden rounded-2xl bg-auth-from text-inverse shadow-lg">
              <div className="flex flex-col gap-2.5 bg-auth-to px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
                <div className="overflow-x-auto">
                  <Segmented
                    size="small"
                    value={activeTab}
                    onChange={(value) => setActiveTab(value as SdkSnippetTab)}
                    options={[
                      { label: t('sdk.tabs.nestjs'), value: 'nestjs' },
                      { label: t('sdk.tabs.express'), value: 'express' },
                      { label: t('sdk.tabs.http'), value: 'http' },
                    ]}
                  />
                </div>
                <Button
                  size="small"
                  className="self-end sm:self-auto"
                  onClick={() => void handleCopy()}
                  icon={
                    copied ? (
                      <Check className="h-3.5 w-3.5 text-success" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )
                  }
                >
                  {t('sdk.copy')}
                </Button>
              </div>
              <pre className="m-0 overflow-x-auto p-4 font-mono text-[11px] leading-relaxed text-inverse sm:p-5 sm:text-sm">
                <code>{SNIPPETS[activeTab]}</code>
              </pre>
            </div>
          </Col>
        </Row>
      </div>
    </section>
  );
}
