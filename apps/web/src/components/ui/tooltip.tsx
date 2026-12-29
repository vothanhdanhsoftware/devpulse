import { Tooltip as AntTooltip } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type TooltipProps = ComponentProps<typeof AntTooltip>;

export function Tooltip(componentProps: TooltipProps): ReactElement {
  return <AntTooltip {...componentProps} />;
}
