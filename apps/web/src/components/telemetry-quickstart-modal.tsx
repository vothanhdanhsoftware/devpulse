import { Check, Code2, Copy } from 'lucide-react';
import { useMemo, useState, type ReactElement } from 'react';
import { HTTP_HEADERS } from '@devpulse/shared-constants';
import { ENV } from '../configs';
import { useTranslation } from '../hooks';
import { Button, Modal, Segmented, Space, Tag, Text, toast } from './ui';
import type {
  QuickstartLanguage,
  TelemetryQuickstartModalProps,
} from './telemetry-quickstart-modal.types';

function resolvePublicApiBaseUrl(): string {
  const configured = ENV.API_BASE_URL.replace(/\/$/, '');
  if (configured.startsWith('/')) {
    return `${window.location.origin}${configured}`;
  }
  return configured;
}

function buildSnippets(
  baseUrl: string,
  apiKey: string,
): Record<QuickstartLanguage, { install?: string; code: string }> {
  const ingestUrl = `${baseUrl}/ingest/batch`;

  return {
    nestjs: {
      install: 'pnpm add @vothanhdanhsoftware/nestjs-sdk',
      code: `import { Module } from '@nestjs/common';
import { DevPulseModule } from '@vothanhdanhsoftware/nestjs-sdk';

@Module({
  imports: [
    DevPulseModule.forRoot({
      apiKey: process.env.DEVPULSE_API_KEY ?? '${apiKey}',
      endpoint: '${baseUrl}',
    }),
  ],
})
export class AppModule {}`,
    },
    express: {
      install: 'pnpm add @vothanhdanhsoftware/node-sdk',
      code: `import express from 'express';
import {
  DevPulseClient,
  createDevPulseExpressMiddleware,
  createDevPulseExpressErrorMiddleware,
} from '@vothanhdanhsoftware/node-sdk';

const app = express();
const devpulse = new DevPulseClient({
  apiKey: process.env.DEVPULSE_API_KEY ?? '${apiKey}',
  endpoint: '${baseUrl}',
});

app.use(createDevPulseExpressMiddleware(devpulse));
// ...your routes...
app.use(createDevPulseExpressErrorMiddleware(devpulse));`,
    },
    python: {
      code: `import httpx

httpx.post(
    "${ingestUrl}",
    headers={"${HTTP_HEADERS.API_KEY}": "${apiKey}"},
    json={
        "metrics": [
            {"method": "GET", "route": "/api/orders", "statusCode": 200, "durationMs": 45}
        ],
        "errors": [
            {"name": "ValueError", "message": "Invalid order payload", "route": "/api/orders", "statusCode": 500}
        ],
    },
    timeout=3.0,
)`,
    },
    go: {
      code: `payload := []byte(\`{"metrics":[{"method":"POST","route":"/api/orders","statusCode":201,"durationMs":38}]}\`)
req, _ := http.NewRequest("POST", "${ingestUrl}", bytes.NewBuffer(payload))
req.Header.Set("Content-Type", "application/json")
req.Header.Set("${HTTP_HEADERS.API_KEY}", "${apiKey}")

client := &http.Client{Timeout: 3 * time.Second}
resp, err := client.Do(req)`,
    },
    php: {
      code: `use Illuminate\\Support\\Facades\\Http;

Http::timeout(3)
    ->withHeaders(['${HTTP_HEADERS.API_KEY}' => '${apiKey}'])
    ->post('${ingestUrl}', [
        'metrics' => [
            ['method' => 'POST', 'route' => '/api/orders', 'statusCode' => 201, 'durationMs' => 42],
        ],
        'errors' => [],
    ]);`,
    },
    curl: {
      code: `curl -X POST ${ingestUrl} \\
  -H "Content-Type: application/json" \\
  -H "${HTTP_HEADERS.API_KEY}: ${apiKey}" \\
  -d '{
    "metrics": [
      { "method": "POST", "route": "/api/orders", "statusCode": 201, "durationMs": 42 }
    ],
    "errors": [
      { "name": "TypeError", "message": "Cannot read property id", "method": "POST", "route": "/api/orders", "statusCode": 500 }
    ]
  }'`,
    },
  };
}

export function TelemetryQuickstartModal({
  open,
  apiKey,
  onClose,
}: TelemetryQuickstartModalProps): ReactElement {
  const { t } = useTranslation('common');
  const [lang, setLang] = useState<QuickstartLanguage>('nestjs');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const baseUrl = useMemo(() => resolvePublicApiBaseUrl(), []);
  const effectiveKey = apiKey?.trim() || 'dp_live_your_api_key';
  const snippets = useMemo(
    () => buildSnippets(baseUrl, effectiveKey),
    [baseUrl, effectiveKey],
  );
  const current = snippets[lang];

  const handleCopy = async (text: string, key: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    toast.success(t('quickstart.copied'));
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      width={720}
      title={
        <div className="flex items-center gap-2">
          <Code2 className="h-4 w-4 text-primary" />
          <span>{t('quickstart.title')}</span>
        </div>
      }
      footer={
        <Button type="primary" onClick={onClose}>
          {t('quickstart.close')}
        </Button>
      }
    >
      <Space direction="vertical" size={16} className="w-full">
        <Text type="secondary" className="block text-sm">
          {t('quickstart.subtitle')}
        </Text>

        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-solid border-border bg-layout px-3.5 py-2.5 text-xs">
          <span className="font-medium text-secondary">
            {t('quickstart.endpointLabel')}:
          </span>
          <Tag color="blue" className="!m-0 font-mono">
            POST {baseUrl}/ingest/batch
          </Tag>
          <span className="font-medium text-secondary">
            {t('quickstart.headerLabel')}:
          </span>
          <Tag className="!m-0 font-mono">{HTTP_HEADERS.API_KEY}</Tag>
        </div>

        <div className="overflow-x-auto pb-1">
          <Segmented<QuickstartLanguage>
            value={lang}
            onChange={setLang}
            options={[
              { value: 'nestjs', label: t('quickstart.tabs.nestjs') },
              { value: 'express', label: t('quickstart.tabs.express') },
              { value: 'python', label: t('quickstart.tabs.python') },
              { value: 'go', label: t('quickstart.tabs.go') },
              { value: 'php', label: t('quickstart.tabs.php') },
              { value: 'curl', label: t('quickstart.tabs.curl') },
            ]}
          />
        </div>

        {current.install && (
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <Text strong className="text-xs">
                {t('quickstart.installTitle')}
              </Text>
              <Button
                size="small"
                onClick={() => void handleCopy(current.install ?? '', 'install')}
                icon={
                  copiedKey === 'install' ? (
                    <Check className="h-3.5 w-3.5 text-success" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )
                }
              >
                {t('quickstart.copy')}
              </Button>
            </div>
            <pre className="m-0 overflow-x-auto rounded-lg bg-auth-from p-3.5 font-mono text-xs text-inverse">
              <code>{current.install}</code>
            </pre>
          </div>
        )}

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <Text strong className="text-xs">
              {current.install
                ? t('quickstart.codeTitle')
                : t('quickstart.httpOnlyTitle')}
            </Text>
            <Button
              size="small"
              onClick={() => void handleCopy(current.code, 'code')}
              icon={
                copiedKey === 'code' ? (
                  <Check className="h-3.5 w-3.5 text-success" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )
              }
            >
              {t('quickstart.copy')}
            </Button>
          </div>
          <pre className="m-0 max-h-80 overflow-auto rounded-lg bg-auth-from p-4 font-mono text-xs leading-relaxed text-inverse">
            <code>{current.code}</code>
          </pre>
        </div>
      </Space>
    </Modal>
  );
}
