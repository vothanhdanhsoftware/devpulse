import { InputNumber as AntInputNumber } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type InputNumberProps = ComponentProps<typeof AntInputNumber>;

export function InputNumber(componentProps: InputNumberProps): ReactElement {
  return <AntInputNumber {...componentProps} />;
}
