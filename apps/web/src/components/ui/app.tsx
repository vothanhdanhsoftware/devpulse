import { App as AntApp } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type AppProps = ComponentProps<typeof AntApp>;

export function App(componentProps: AppProps): ReactElement {
  return <AntApp {...componentProps} />;
}

/** Truy cập `message`, `notification`, `modal` theo context của Ant Design App. */
export const useApp = AntApp.useApp;
