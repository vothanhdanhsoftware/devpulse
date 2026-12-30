import { Badge as AntBadge } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type BadgeProps = ComponentProps<typeof AntBadge>;

export function Badge(componentProps: BadgeProps): ReactElement {
  return <AntBadge {...componentProps} />;
}
