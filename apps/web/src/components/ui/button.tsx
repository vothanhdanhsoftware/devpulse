import { Button as AntButton } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type ButtonProps = ComponentProps<typeof AntButton>;

export function Button(componentProps: ButtonProps): ReactElement {
  return <AntButton {...componentProps} />;
}
