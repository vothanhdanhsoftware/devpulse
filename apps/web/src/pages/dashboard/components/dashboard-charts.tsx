import { useMemo, type ReactElement } from 'react';
import type { EChartsCoreOption } from 'echarts/core';
import { EChart } from '../../../components/echart';
import { Card, Col, Empty, EMPTY_IMAGE_SIMPLE, Row } from '../../../components/ui';
import { COLORS } from '../../../configs';
import { useLocale, useTranslation } from '../../../hooks';
import type { DashboardChartsProps } from './dashboard-components.types';

export function DashboardCharts({ overview }: DashboardChartsProps): ReactElement {
  const { locale } = useLocale();
  const { t } = useTranslation(['dashboard', 'monitor']);

  const hourlyMetrics = useMemo(
    () => overview?.hourlyMetrics ?? [],
    [overview?.hourlyMetrics],
  );

  const trendOption = useMemo<EChartsCoreOption>(() => {
    const labels = hourlyMetrics.map((item) =>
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
        left: 44,
        right: 48,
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
          name: 'ms',
          nameTextStyle: { color: COLORS.text.subtle, fontSize: 11 },
          splitLine: { lineStyle: { color: COLORS.border, type: 'dashed' } },
          axisLabel: { color: COLORS.text.subtle, fontSize: 11 },
        },
        {
          type: 'value',
          min: 0,
          max: 100,
          name: '%',
          nameTextStyle: { color: COLORS.text.subtle, fontSize: 11 },
          splitLine: { show: false },
          axisLabel: { color: COLORS.text.subtle, fontSize: 11, formatter: '{value}%' },
        },
      ],
      series: [
        {
          name: t('charts.latencySeries'),
          type: 'line',
          smooth: true,
          yAxisIndex: 0,
          data: hourlyMetrics.map((item) => item.avgResponseTimeMs),
          itemStyle: { color: COLORS.primary },
          lineStyle: { width: 2.5, color: COLORS.primary },
          areaStyle: { color: COLORS.primary, opacity: 0.12 },
        },
        {
          name: t('charts.uptimeSeries'),
          type: 'line',
          smooth: true,
          yAxisIndex: 1,
          data: hourlyMetrics.map((item) => item.uptimePct),
          itemStyle: { color: COLORS.success },
          lineStyle: { width: 2, color: COLORS.success },
        },
      ],
    };
  }, [hourlyMetrics, locale, t]);

  const statusBreakdownOption = useMemo<EChartsCoreOption>(() => {
    const up = overview?.upMonitors ?? 0;
    const down = overview?.downMonitors ?? 0;
    const degraded = overview?.degradedMonitors ?? 0;
    const paused = overview?.pausedMonitors ?? 0;
    const pending = Math.max(
      0,
      (overview?.totalMonitors ?? 0) - up - down - degraded - paused,
    );

    const data = [
      { value: up, name: t('monitor:status.UP'), itemStyle: { color: COLORS.success } },
      {
        value: down,
        name: t('monitor:status.DOWN'),
        itemStyle: { color: COLORS.error },
      },
      {
        value: degraded,
        name: t('monitor:status.DEGRADED'),
        itemStyle: { color: COLORS.warning },
      },
      {
        value: paused,
        name: t('monitor:status.PAUSED'),
        itemStyle: { color: COLORS.text.muted },
      },
      {
        value: pending,
        name: t('charts.pending'),
        itemStyle: { color: COLORS.info },
      },
    ].filter((item) => item.value > 0);

    return {
      tooltip: {
        trigger: 'item',
        formatter: '{b}: {c} ({d}%)',
      },
      legend: {
        bottom: 0,
        textStyle: { color: COLORS.text.secondary, fontSize: 12 },
      },
      series: [
        {
          type: 'pie',
          radius: ['52%', '76%'],
          center: ['50%', '44%'],
          avoidLabelOverlap: true,
          itemStyle: {
            borderRadius: 6,
            borderColor: COLORS.background.container,
            borderWidth: 2,
          },
          label: { show: false },
          data,
        },
      ],
    };
  }, [overview, t]);

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} lg={16}>
        <Card
          title={t('charts.trendTitle')}
          className="h-full !rounded-xl border border-solid border-border"
        >
          {hourlyMetrics.length > 0 ? (
            <EChart option={trendOption} className="h-[260px] w-full" />
          ) : (
            <div className="flex h-[260px] items-center justify-center">
              <Empty image={EMPTY_IMAGE_SIMPLE} description={t('charts.trendEmpty')} />
            </div>
          )}
        </Card>
      </Col>

      <Col xs={24} lg={8}>
        <Card
          title={t('charts.statusTitle')}
          className="h-full !rounded-xl border border-solid border-border"
        >
          {(overview?.totalMonitors ?? 0) > 0 ? (
            <EChart option={statusBreakdownOption} className="h-[260px] w-full" />
          ) : (
            <div className="flex h-[260px] items-center justify-center">
              <Empty image={EMPTY_IMAGE_SIMPLE} description={t('charts.statusEmpty')} />
            </div>
          )}
        </Card>
      </Col>
    </Row>
  );
}
