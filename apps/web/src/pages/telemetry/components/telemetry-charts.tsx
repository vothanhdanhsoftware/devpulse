import { useMemo, type ReactElement } from 'react';
import type { EChartsCoreOption } from 'echarts/core';
import { EChart } from '../../../components/echart';
import { Card, Empty, EMPTY_IMAGE_SIMPLE } from '../../../components/ui';
import { COLORS } from '../../../configs';
import { useLocale, useTranslation } from '../../../hooks';
import type { TelemetryChartsProps } from './telemetry-components.types';

export function TelemetryCharts({ overview }: TelemetryChartsProps): ReactElement {
  const { locale } = useLocale();
  const { t } = useTranslation('telemetry');

  const points = useMemo(() => overview?.hourlyPoints ?? [], [overview?.hourlyPoints]);

  const chartOption = useMemo<EChartsCoreOption>(() => {
    const labels = points.map((item) =>
      new Date(item.hour).toLocaleTimeString(locale === 'en' ? 'en-US' : 'vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    );

    return {
      tooltip: {
        trigger: 'axis',
      },
      legend: {
        bottom: 0,
        textStyle: { color: COLORS.text.secondary, fontSize: 12 },
      },
      grid: {
        top: 16,
        left: 48,
        right: 52,
        bottom: 40,
      },
      xAxis: {
        type: 'category',
        data: labels,
        axisLine: { lineStyle: { color: COLORS.border } },
        axisLabel: { color: COLORS.text.subtle, fontSize: 11 },
      },
      yAxis: [
        {
          type: 'value',
          name: 'req',
          nameTextStyle: { color: COLORS.text.subtle, fontSize: 11 },
          splitLine: { lineStyle: { color: COLORS.border, type: 'dashed' } },
          axisLabel: { color: COLORS.text.subtle, fontSize: 11 },
        },
        {
          type: 'value',
          name: 'ms',
          nameTextStyle: { color: COLORS.text.subtle, fontSize: 11 },
          splitLine: { show: false },
          axisLabel: { color: COLORS.text.subtle, fontSize: 11, formatter: '{value}ms' },
        },
      ],
      series: [
        {
          name: t('charts.requestsSeries'),
          type: 'bar',
          yAxisIndex: 0,
          barMaxWidth: 24,
          data: points.map((item) => item.requestCount),
          itemStyle: { color: COLORS.primary, borderRadius: [4, 4, 0, 0] },
        },
        {
          name: t('charts.errorsSeries'),
          type: 'bar',
          yAxisIndex: 0,
          barMaxWidth: 24,
          data: points.map((item) => item.errorCount),
          itemStyle: { color: COLORS.error, borderRadius: [4, 4, 0, 0] },
        },
        {
          name: t('charts.latencySeries'),
          type: 'line',
          smooth: true,
          yAxisIndex: 1,
          data: points.map((item) => item.avgDurationMs),
          itemStyle: { color: COLORS.warning },
          lineStyle: { width: 2.5, color: COLORS.warning },
        },
      ],
    };
  }, [points, locale, t]);

  return (
    <Card
      title={t('charts.title')}
      className="!rounded-xl border border-solid border-border"
    >
      {points.length > 0 ? (
        <EChart option={chartOption} className="h-[270px] w-full" />
      ) : (
        <div className="flex h-[240px] items-center justify-center">
          <Empty image={EMPTY_IMAGE_SIMPLE} description={t('charts.empty')} />
        </div>
      )}
    </Card>
  );
}
