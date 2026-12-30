import { Popconfirm as AntPopconfirm } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type PopconfirmProps = ComponentProps<typeof AntPopconfirm>;

export function Popconfirm(componentProps: PopconfirmProps): ReactElement {
  return <AntPopconfirm {...componentProps} />;
}
