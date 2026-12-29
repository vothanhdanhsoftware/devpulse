import { Spin as AntSpin } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type SpinProps = ComponentProps<typeof AntSpin>;

export function Spin(componentProps: SpinProps): ReactElement {
  return <AntSpin {...componentProps} />;
}
