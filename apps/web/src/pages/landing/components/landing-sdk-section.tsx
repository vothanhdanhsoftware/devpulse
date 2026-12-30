import { Check, CheckCircle2, Copy } from 'lucide-react';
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
    <section id="sdk" className="border-y border-border bg-surface py-16 sm:py-24">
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

            <ul className="mt-6 list-none space-y-3 p-0 text-sm text-secondary">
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
            <div className="overflow-hidden rounded-2xl border border-border bg-auth-from text-inverse shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-inverse/10 bg-auth-to px-4 py-3">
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
                <Button
                  size="small"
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
              <pre className="m-0 overflow-x-auto p-5 font-mono text-xs leading-relaxed text-inverse sm:text-sm">
                <code>{SNIPPETS[activeTab]}</code>
              </pre>
            </div>
          </Col>
        </Row>
      </div>
    </section>
  );
}
