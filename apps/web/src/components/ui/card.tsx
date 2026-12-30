import { Card as AntCard } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type CardProps = ComponentProps<typeof AntCard>;

export function Card(componentProps: CardProps): ReactElement {
  return <AntCard {...componentProps} />;
}
