import type { ReactElement } from 'react';
import { RotateCcw } from 'lucide-react';
import type { HttpMethod, HttpRouteMetricSummary } from '@devpulse/shared-types';
import {
  Button,
  Empty,
  EMPTY_IMAGE_SIMPLE,
  Table,
  Tag,
  type TableColumnsType,
} from '../../../components/ui';
import { TAG_COLORS } from '../../../configs';
import { useTranslation } from '../../../hooks';
import type { TelemetryRoutesTableProps } from './telemetry-components.types';

function resolveMethodColor(method: string): string {
  const key = method.toUpperCase() as HttpMethod;
  return TAG_COLORS.httpMethod[key] ?? 'default';
}

export function TelemetryRoutesTable({
  routes,
  loading,
  hasActiveFilter,
  onResetFilter,
}: TelemetryRoutesTableProps): ReactElement {
  const { t } = useTranslation('telemetry');

  const columns: TableColumnsType<HttpRouteMetricSummary> = [
    {
      title: t('routeColumns.endpoint'),
      key: 'endpoint',
      sorter: (a, b) => a.route.localeCompare(b.route),
      render: (_, record) => (
        <div className="flex items-center gap-2">
          <Tag color={resolveMethodColor(record.method)} className="!m-0 text-[11px]">
            {record.method}
          </Tag>
          <code className="rounded bg-layout px-2 py-0.5 font-mono text-xs text-base">
            {record.route}
          </code>
        </div>
      ),
    },
    {
      title: t('routeColumns.requests'),
      dataIndex: 'requestCount',
      key: 'requestCount',
      width: 115,
      sorter: (a, b) => a.requestCount - b.requestCount,
      render: (count: number) => <span className="font-semibold text-base">{count}</span>,
    },
    {
      title: t('routeColumns.errors'),
      dataIndex: 'errorCount',
      key: 'errorCount',
      width: 105,
      sorter: (a, b) => a.errorCount - b.errorCount,
      render: (count: number) => (
        <Tag color={count > 0 ? 'error' : 'default'} className="!m-0">
          {count}
        </Tag>
      ),
    },
    {
      title: t('routeColumns.errorRate'),
      dataIndex: 'errorRatePct',
      key: 'errorRatePct',
      width: 115,
      sorter: (a, b) => a.errorRatePct - b.errorRatePct,
      render: (pct: number) => (
        <span className={pct > 0 ? 'font-semibold text-error' : 'text-secondary'}>
          {pct.toFixed(2)}%
        </span>
      ),
    },
    {
      title: t('routeColumns.avgLatency'),
      dataIndex: 'avgDurationMs',
      key: 'avgDurationMs',
      width: 110,
      sorter: (a, b) => a.avgDurationMs - b.avgDurationMs,
      render: (ms: number) => (
        <code className="rounded bg-layout px-2 py-0.5 font-mono text-xs text-secondary">
          {ms} ms
        </code>
      ),
    },
    {
      title: t('routeColumns.p95Latency'),
      dataIndex: 'p95DurationMs',
      key: 'p95DurationMs',
      width: 110,
      sorter: (a, b) => a.p95DurationMs - b.p95DurationMs,
      render: (ms: number) => (
        <code className="rounded bg-layout px-2 py-0.5 font-mono text-xs font-semibold text-base">
          {ms} ms
        </code>
      ),
    },
  ];

  const emptyContent = hasActiveFilter ? (
    <Empty image={EMPTY_IMAGE_SIMPLE} description={t('emptyFiltered')}>
      <Button icon={<RotateCcw size={14} />} onClick={onResetFilter}>
        {t('resetFilter')}
      </Button>
    </Empty>
  ) : (
    <Empty image={EMPTY_IMAGE_SIMPLE} description={t('emptyRoutes')} />
  );

  return (
    <Table<HttpRouteMetricSummary>
      rowKey={(record) => `${record.method}:${record.route}`}
      columns={columns}
      dataSource={routes}
      loading={loading}
      scroll={{ x: 760 }}
      pagination={false}
      locale={{ emptyText: emptyContent }}
    />
  );
}
