import { ConfigProvider as AntConfigProvider } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type ConfigProviderProps = ComponentProps<typeof AntConfigProvider>;

export function ConfigProvider(componentProps: ConfigProviderProps): ReactElement {
  return <AntConfigProvider {...componentProps} />;
}
