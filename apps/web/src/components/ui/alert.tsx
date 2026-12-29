import { Alert as AntAlert } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type AlertProps = ComponentProps<typeof AntAlert>;

export function Alert(componentProps: AlertProps): ReactElement {
  return <AntAlert {...componentProps} />;
}
