import { Switch as AntSwitch } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type SwitchProps = ComponentProps<typeof AntSwitch>;

export function Switch(componentProps: SwitchProps): ReactElement {
  return <AntSwitch {...componentProps} />;
}
