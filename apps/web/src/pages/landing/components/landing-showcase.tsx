import {
  Activity,
  BellRing,
  Bug,
  CheckCircle2,
  Globe,
  Mail,
  Radio,
  Send,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Col, Row, Segmented, Tag } from '../../../components/ui';
import type { ShowcaseTab } from './landing-components.types';

const TAB_URLS: Record<ShowcaseTab, string> = {
  dashboard: 'https://devpulse.vothanhdanh.io.vn/dashboard',
  monitors: 'https://devpulse.vothanhdanh.io.vn/monitors',
  telemetry: 'https://devpulse.vothanhdanh.io.vn/telemetry',
  alerts: 'https://devpulse.vothanhdanh.io.vn/alert-rules',
};

const LATENCY_BARS = [
  { label: '00h', heightClass: 'h-12' },
  { label: '02h', heightClass: 'h-10' },
  { label: '04h', heightClass: 'h-9' },
  { label: '06h', heightClass: 'h-11' },
  { label: '08h', heightClass: 'h-16' },
  { label: '10h', heightClass: 'h-20' },
  { label: '12h', heightClass: 'h-24' },
  { label: '14h', heightClass: 'h-20' },
  { label: '16h', heightClass: 'h-16' },
  { label: '18h', heightClass: 'h-14' },
  { label: '20h', heightClass: 'h-12' },
  { label: '22h', heightClass: 'h-10' },
];

const DEMO_MONITORS = [
  {
    name: 'Production API Health',
    method: 'GET',
    url: 'https://api.example.com/health',
    interval: '1m',
    latency: '36 ms',
    status: 'UP' as const,
  },
  {
    name: 'Storefront Web App',
    method: 'GET',
    url: 'https://app.example.com',
    interval: '1m',
    latency: '68 ms',
    status: 'UP' as const,
  },
  {
    name: 'Booking Webhook',
    method: 'POST',
    url: 'https://api.example.com/webhooks/booking',
    interval: '5m',
    latency: '412 ms',
    status: 'DEGRADED' as const,
  },
  {
    name: 'Staging Portal',
    method: 'GET',
    url: 'https://staging.example.com',
    interval: '5m',
    latency: '52 ms',
    status: 'UP' as const,
  },
];

const DEMO_ROUTES = [
  { method: 'POST', route: '/api/orders', p95: '184 ms', widthClass: 'w-4/5' },
  { method: 'GET', route: '/api/products/:id', p95: '92 ms', widthClass: 'w-3/5' },
  { method: 'POST', route: '/api/auth/login', p95: '74 ms', widthClass: 'w-1/2' },
  { method: 'GET', route: '/api/bookings', p95: '48 ms', widthClass: 'w-1/3' },
];

const DEMO_ERRORS = [
  {
    name: 'TypeError',
    message: "Cannot read properties of undefined (reading 'customerId')",
    route: 'POST /api/orders',
    count: 14,
    status: 'OPEN' as const,
  },
  {
    name: 'TimeoutError',
    message: 'Upstream payment gateway exceeded 5000ms timeout',
    route: 'POST /api/payments/charge',
    count: 3,
    status: 'RESOLVED' as const,
  },
];

export function LandingShowcase() {
  const { t } = useTranslation('landing');
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('dashboard');

  return (
    <section id="showcase" className="border-0 bg-surface py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <div className="text-xs font-bold uppercase tracking-widest text-primary">
            {t('showcase.eyebrow')}
          </div>
          <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-base sm:text-4xl">
            {t('showcase.title')}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-secondary sm:text-base">
            {t('showcase.subtitle')}
          </p>
        </div>

        <div className="mt-8 flex justify-start overflow-x-auto pb-2 sm:justify-center">
          <Segmented
            size="middle"
            value={activeTab}
            onChange={(value) => setActiveTab(value as ShowcaseTab)}
            options={[
              {
                label: t('showcase.tabs.dashboard'),
                value: 'dashboard',
                icon: <Activity className="h-4 w-4" />,
              },
              {
                label: t('showcase.tabs.monitors'),
                value: 'monitors',
                icon: <Radio className="h-4 w-4" />,
              },
              {
                label: t('showcase.tabs.telemetry'),
                value: 'telemetry',
                icon: <Bug className="h-4 w-4" />,
              },
              {
                label: t('showcase.tabs.alerts'),
                value: 'alerts',
                icon: <BellRing className="h-4 w-4" />,
              },
            ]}
          />
        </div>

        <div className="mt-8 overflow-hidden rounded-2xl shadow-sm bg-layout shadow-lg">
          {/* Browser Chrome */}
          <div className="flex items-center justify-between gap-2 border-0 bg-surface px-3 py-2.5 sm:px-4 sm:py-3">
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-error/70 sm:h-3 sm:w-3" />
              <span className="h-2.5 w-2.5 rounded-full bg-warning/70 sm:h-3 sm:w-3" />
              <span className="h-2.5 w-2.5 rounded-full bg-success/70 sm:h-3 sm:w-3" />
            </div>
            <div className="flex min-w-0 max-w-[210px] items-center gap-1.5 rounded-lg bg-layout px-2.5 py-1 font-mono text-[11px] text-secondary shadow-sm sm:max-w-none sm:gap-2 sm:px-3 sm:text-xs">
              <Globe className="h-3.5 w-3.5 shrink-0 text-muted" />
              <span className="truncate">{TAB_URLS[activeTab]}</span>
            </div>
            <div className="hidden w-12 sm:block" />
          </div>

          {/* Interactive Screen Content */}
          <div className="p-4 sm:p-8">
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                <Row gutter={[16, 16]}>
                  <Col xs={12} md={6}>
                    <div className="rounded-xl shadow-sm bg-surface p-4">
                      <div className="text-xs text-secondary">
                        {t('showcase.dashboard.uptime')}
                      </div>
                      <div className="mt-1.5 text-2xl font-bold text-success">99.98%</div>
                    </div>
                  </Col>
                  <Col xs={12} md={6}>
                    <div className="rounded-xl shadow-sm bg-surface p-4">
                      <div className="text-xs text-secondary">
                        {t('showcase.dashboard.monitors')}
                      </div>
                      <div className="mt-1.5 text-2xl font-bold text-base">12</div>
                    </div>
                  </Col>
                  <Col xs={12} md={6}>
                    <div className="rounded-xl shadow-sm bg-surface p-4">
                      <div className="text-xs text-secondary">
                        {t('showcase.dashboard.latency')}
                      </div>
                      <div className="mt-1.5 text-2xl font-bold text-primary">41 ms</div>
                    </div>
                  </Col>
                  <Col xs={12} md={6}>
                    <div className="rounded-xl shadow-sm bg-surface p-4">
                      <div className="text-xs text-secondary">
                        {t('showcase.dashboard.incidents')}
                      </div>
                      <div className="mt-1.5 text-2xl font-bold text-base">0</div>
                    </div>
                  </Col>
                </Row>

                <div className="rounded-xl shadow-sm bg-surface p-5">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-base">
                      {t('showcase.dashboard.chartTitle')}
                    </span>
                    <Tag color="blue">{t('showcase.dashboard.chartLegend')}</Tag>
                  </div>
                  <div className="flex h-36 items-end justify-between gap-1 border-0 pb-2 sm:gap-2">
                    {LATENCY_BARS.map((bar, index) => (
                      <div
                        key={bar.label}
                        className="flex flex-1 flex-col items-center gap-1.5 sm:gap-2"
                      >
                        <div
                          className={`w-full max-w-8 rounded-t-md bg-primary/80 transition-colors hover:bg-primary ${bar.heightClass}`}
                        />
                        <span
                          className={`text-[10px] text-muted ${index % 2 === 1 ? 'hidden sm:inline' : ''}`}
                        >
                          {bar.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'monitors' && (
              <div className="rounded-xl shadow-sm bg-surface p-5">
                <div className="mb-4 text-sm font-semibold text-base">
                  {t('showcase.monitors.title')}
                </div>
                <div className="divide-y divide-border">
                  {DEMO_MONITORS.map((item) => (
                    <div
                      key={item.name}
                      className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Tag color={item.method === 'POST' ? 'green' : 'blue'}>
                            {item.method}
                          </Tag>
                          <span className="font-medium text-base">{item.name}</span>
                        </div>
                        <div className="mt-1 truncate font-mono text-xs text-muted">
                          {item.url}
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-xs">
                        <span className="text-secondary">
                          {t('showcase.monitors.interval')}: <b>{item.interval}</b>
                        </span>
                        <span className="text-secondary">
                          {t('showcase.monitors.response')}: <b>{item.latency}</b>
                        </span>
                        <Tag color={item.status === 'UP' ? 'success' : 'warning'}>
                          {item.status}
                        </Tag>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'telemetry' && (
              <Row gutter={[16, 16]}>
                <Col xs={24} lg={12}>
                  <div className="h-full rounded-xl shadow-sm bg-surface p-5">
                    <div className="mb-4 text-sm font-semibold text-base">
                      {t('showcase.telemetry.routesTitle')}
                    </div>
                    <div className="space-y-4">
                      {DEMO_ROUTES.map((item) => (
                        <div key={item.route}>
                          <div className="mb-1.5 flex items-center justify-between text-xs">
                            <span className="font-mono font-medium text-base">
                              <Tag color={item.method === 'POST' ? 'green' : 'blue'}>
                                {item.method}
                              </Tag>
                              {item.route}
                            </span>
                            <span className="font-semibold text-primary">{item.p95}</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-layout">
                            <div
                              className={`h-full rounded-full bg-primary ${item.widthClass}`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </Col>
                <Col xs={24} lg={12}>
                  <div className="h-full rounded-xl shadow-sm bg-surface p-5">
                    <div className="mb-4 text-sm font-semibold text-base">
                      {t('showcase.telemetry.errorsTitle')}
                    </div>
                    <div className="space-y-3">
                      {DEMO_ERRORS.map((err) => (
                        <div
                          key={err.name}
                          className="rounded-lg shadow-sm bg-layout p-3.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold text-error">
                              {err.name}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-secondary">
                                {err.count} {t('showcase.telemetry.events')}
                              </span>
                              <Tag color={err.status === 'OPEN' ? 'error' : 'success'}>
                                {err.status}
                              </Tag>
                            </div>
                          </div>
                          <p className="mt-1.5 mb-1 text-xs text-base">{err.message}</p>
                          <div className="font-mono text-[11px] text-muted">
                            {err.route}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </Col>
              </Row>
            )}

            {activeTab === 'alerts' && (
              <Row gutter={[16, 16]}>
                <Col xs={24} md={12}>
                  <div className="h-full rounded-xl shadow-sm bg-surface p-5">
                    <div className="mb-4 text-sm font-semibold text-base">
                      {t('showcase.alerts.channelsTitle')}
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between rounded-lg shadow-sm bg-layout p-3.5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-info/10 text-info">
                            <Send className="h-4 w-4" />
                          </span>
                          <div>
                            <div className="text-sm font-medium text-base">
                              Telegram Ops Bot
                            </div>
                            <div className="text-xs text-muted">
                              @devpulse_bot · Chat #6149...
                            </div>
                          </div>
                        </div>
                        <Tag color="success">{t('showcase.alerts.connected')}</Tag>
                      </div>
                      <div className="flex items-center justify-between rounded-lg shadow-sm bg-layout p-3.5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <Mail className="h-4 w-4" />
                          </span>
                          <div>
                            <div className="text-sm font-medium text-base">
                              Resend Team Email
                            </div>
                            <div className="text-xs text-muted">
                              alerts@vothanhdanh.io.vn
                            </div>
                          </div>
                        </div>
                        <Tag color="success">{t('showcase.alerts.connected')}</Tag>
                      </div>
                    </div>
                  </div>
                </Col>
                <Col xs={24} md={12}>
                  <div className="h-full rounded-xl shadow-sm bg-surface p-5">
                    <div className="mb-4 text-sm font-semibold text-base">
                      {t('showcase.alerts.rulesTitle')}
                    </div>
                    <div className="space-y-3">
                      {[
                        'Production API DOWN → Telegram + Email',
                        'p95 Latency > 800ms → Telegram Ops Bot',
                        'Incident RECOVERED → Resend Team Email',
                      ].map((rule) => (
                        <div
                          key={rule}
                          className="flex items-center justify-between gap-2 rounded-lg shadow-sm bg-layout px-3.5 py-3 text-xs"
                        >
                          <span className="flex items-center gap-2 font-medium text-base">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                            {rule}
                          </span>
                          <Tag color="blue">{t('showcase.alerts.active')}</Tag>
                        </div>
                      ))}
                    </div>
                  </div>
                </Col>
              </Row>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
