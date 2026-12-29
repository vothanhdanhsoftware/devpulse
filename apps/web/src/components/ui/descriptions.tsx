import { Descriptions as AntDescriptions } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type DescriptionsProps = ComponentProps<typeof AntDescriptions>;
export type DescriptionsItemProps = ComponentProps<typeof AntDescriptions.Item>;

export function Descriptions(componentProps: DescriptionsProps): ReactElement {
  return <AntDescriptions {...componentProps} />;
}

export function DescriptionsItem(componentProps: DescriptionsItemProps): ReactElement {
  return <AntDescriptions.Item {...componentProps} />;
}
