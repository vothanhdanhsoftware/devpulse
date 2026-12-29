import { useMemo, useState, type ReactElement } from 'react';
import type { EChartsCoreOption } from 'echarts/core';
import { Check, Copy, Pause, Play } from 'lucide-react';
import type { MonitorCheckItem } from '@devpulse/shared-types';
import { EChart } from '../../../components/echart';
import {
  Button,
  Descriptions,
  DescriptionsItem,
  Drawer,
  Empty,
  EMPTY_IMAGE_SIMPLE,
  Space,
  Table,
  Tag,
  Text,
  Tooltip,
  toast,
  type TableColumnsType,
} from '../../../components/ui';
import { COLORS, TAG_COLORS } from '../../../configs';
import { useLocale, useMonitorDetailQuery, useTranslation } from '../../../hooks';
import { copyToClipboard } from '../../../utils';
import type { MonitorDetailDrawerProps } from './monitor-components.types';

export function MonitorDetailDrawer({
  monitor,
  workspaceId,
  canEdit,
  toggling,
  onToggle,
  onClose,
}: MonitorDetailDrawerProps): ReactElement {
  const { locale } = useLocale();
  const { t } = useTranslation('monitor');
  const [copiedUrl, setCopiedUrl] = useState(false);

  const detailQuery = useMonitorDetailQuery(workspaceId, monitor?.id);
  const activeMonitor = detailQuery.data ?? monitor;
  const checks = useMemo(
    () => detailQuery.data?.recentChecks ?? [],
    [detailQuery.data?.recentChecks],
  );

  const latencyChartOption = useMemo<EChartsCoreOption>(() => {
    const ordered = [...checks].reverse();
    return {
      tooltip: {
        trigger: 'axis',
        valueFormatter: (value: unknown) => `${String(value)} ms`,
      },
      grid: {
        top: 12,
        left: 44,
        right: 16,
        bottom: 28,
      },
      xAxis: {
        type: 'category',
        data: ordered.map((item) =>
          new Date(item.checkedAt).toLocaleTimeString(
            locale === 'en' ? 'en-US' : 'vi-VN',
            { hour: '2-digit', minute: '2-digit', second: '2-digit' },
          ),
        ),
        axisLine: { lineStyle: { color: COLORS.border } },
        axisLabel: { color: COLORS.text.subtle, fontSize: 10 },
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: COLORS.border, type: 'dashed' } },
        axisLabel: { color: COLORS.text.subtle, fontSize: 10, formatter: '{value}ms' },
      },
      series: [
        {
          type: 'line',
          smooth: true,
          symbolSize: 6,
          lineStyle: { width: 2, color: COLORS.primary },
          areaStyle: { color: COLORS.primary, opacity: 0.12 },
          data: ordered.map((item) => ({
            value: item.responseTimeMs,
            itemStyle: { color: item.isUp ? COLORS.success : COLORS.error },
          })),
        },
      ],
    };
  }, [checks, locale]);

  const handleCopyUrl = async (url: string) => {
    const copied = await copyToClipboard(url);
    if (copied) {
      setCopiedUrl(true);
      toast.success(t('toast.copySuccess', { value: url }));
      window.setTimeout(() => setCopiedUrl(false), 1500);
    } else {
      toast.error(t('toast.copyFailed'));
    }
  };

  const checkColumns: TableColumnsType<MonitorCheckItem> = [
    {
      title: t('drawer.checkColumns.time'),
      dataIndex: 'checkedAt',
      key: 'checkedAt',
      width: 155,
      render: (iso: string) => (
        <span className="whitespace-nowrap text-xs text-secondary">
          {new Date(iso).toLocaleString(locale === 'en' ? 'en-US' : 'vi-VN')}
        </span>
      ),
    },
    {
      title: t('drawer.checkColumns.result'),
      dataIndex: 'isUp',
      key: 'isUp',
      width: 85,
      render: (isUp: boolean) => (
        <Tag color={isUp ? 'success' : 'error'} className="!m-0">
          {isUp ? 'UP' : 'DOWN'}
        </Tag>
      ),
    },
    {
      title: t('drawer.checkColumns.statusCode'),
      dataIndex: 'statusCode',
      key: 'statusCode',
      width: 100,
      render: (code: number | null) =>
        code !== null ? (
          <code className="rounded bg-layout px-1.5 py-0.5 font-mono text-xs text-secondary">
            {code}
          </code>
        ) : (
          <Text type="secondary" className="text-xs">
            —
          </Text>
        ),
    },
    {
      title: t('drawer.checkColumns.latency'),
      dataIndex: 'responseTimeMs',
      key: 'responseTimeMs',
      width: 95,
      render: (ms: number) => (
        <span className="whitespace-nowrap font-mono text-xs text-secondary">
          {ms} ms
        </span>
      ),
    },
    {
      title: t('drawer.checkColumns.error'),
      dataIndex: 'errorMessage',
      key: 'errorMessage',
      render: (msg: string | null) =>
        msg ? (
          <Text type="danger" className="text-xs">
            {msg}
          </Text>
        ) : (
          <Text type="secondary" className="text-xs">
            —
          </Text>
        ),
    },
  ];

  return (
    <Drawer
      title={t('drawer.title', { name: activeMonitor?.name ?? '' })}
      open={Boolean(monitor)}
      onClose={onClose}
      width={620}
      extra={
        activeMonitor &&
        canEdit && (
          <Button
            size="small"
            loading={toggling}
            icon={activeMonitor.isActive ? <Pause size={14} /> : <Play size={14} />}
            onClick={() => onToggle(activeMonitor)}
          >
            {activeMonitor.isActive ? t('actions.pause') : t('actions.resume')}
          </Button>
        )
      }
    >
      {activeMonitor && (
        <Space direction="vertical" size={20} className="w-full">
          <div className="rounded-xl border border-solid border-border bg-layout p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Space size={6} wrap>
                <Tag color={TAG_COLORS.httpMethod[activeMonitor.method]} className="!m-0">
                  {activeMonitor.method}
                </Tag>
                <Tag
                  color={TAG_COLORS.monitorStatus[activeMonitor.status]}
                  className="!m-0"
                >
                  {t(`status.${activeMonitor.status}`)}
                </Tag>
                <Tag
                  color={TAG_COLORS.environmentType[activeMonitor.environmentType]}
                  className="!m-0"
                >
                  {activeMonitor.projectName} · {activeMonitor.environmentName}
                </Tag>
              </Space>
            </div>

            <div className="mt-2.5 flex items-center gap-1.5">
              <code className="flex-1 break-all rounded bg-surface px-2 py-1 font-mono text-xs text-secondary">
                {activeMonitor.url}
              </code>
              <Tooltip title={copiedUrl ? t('actions.copiedUrl') : t('actions.copyUrl')}>
                <Button
                  type="text"
                  size="small"
                  aria-label={t('actions.copyUrl')}
                  icon={
                    copiedUrl ? (
                      <Check size={13} className="text-success" />
                    ) : (
                      <Copy size={13} className="text-muted" />
                    )
                  }
                  onClick={() => void handleCopyUrl(activeMonitor.url)}
                />
              </Tooltip>
            </div>
          </div>

          <Descriptions title={t('drawer.configTitle')} column={2} size="small" bordered>
            <DescriptionsItem label={t('modal.intervalLabel')}>
              {activeMonitor.intervalSeconds}s
            </DescriptionsItem>
            <DescriptionsItem label={t('modal.timeoutLabel')}>
              {activeMonitor.timeoutMs} ms
            </DescriptionsItem>
            <DescriptionsItem label={t('modal.expectedStatusLabel')}>
              HTTP {activeMonitor.expectedStatus}
            </DescriptionsItem>
            <DescriptionsItem label={t('modal.failureThresholdLabel')}>
              {activeMonitor.failureThreshold}
            </DescriptionsItem>
          </Descriptions>

          {checks.length > 0 && (
            <div className="rounded-xl border border-solid border-border bg-surface p-3.5">
              <Text strong className="mb-2 block text-sm">
                {t('drawer.latencyChartTitle')}
              </Text>
              <EChart option={latencyChartOption} className="h-[190px] w-full" />
            </div>
          )}

          <div>
            <Text strong className="mb-2.5 block text-sm">
              {t('drawer.checksTitle', { count: checks.length })}
            </Text>
            <Table<MonitorCheckItem>
              rowKey="id"
              columns={checkColumns}
              dataSource={checks}
              loading={detailQuery.isLoading}
              pagination={false}
              size="small"
              scroll={{ x: 520 }}
              locale={{
                emptyText: (
                  <Empty
                    image={EMPTY_IMAGE_SIMPLE}
                    description={t('drawer.emptyChecks')}
                  />
                ),
              }}
            />
          </div>
        </Space>
      )}
    </Drawer>
  );
}
