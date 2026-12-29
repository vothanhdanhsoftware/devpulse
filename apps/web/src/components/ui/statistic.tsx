import { Statistic as AntStatistic } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type StatisticProps = ComponentProps<typeof AntStatistic>;

export function Statistic(componentProps: StatisticProps): ReactElement {
  return <AntStatistic {...componentProps} />;
}
