import { Menu as AntMenu } from 'antd';
import type { MenuProps as AntMenuProps } from 'antd';
import type { ReactElement } from 'react';

export type MenuProps = AntMenuProps;

export function Menu(componentProps: MenuProps): ReactElement {
  return <AntMenu {...componentProps} />;
}
