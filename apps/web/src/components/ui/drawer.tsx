import { Drawer as AntDrawer } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type DrawerProps = ComponentProps<typeof AntDrawer>;

export function Drawer(componentProps: DrawerProps): ReactElement {
  return <AntDrawer {...componentProps} />;
}
