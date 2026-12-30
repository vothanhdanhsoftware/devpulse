import { Dropdown as AntDropdown } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type DropdownProps = ComponentProps<typeof AntDropdown>;

export function Dropdown(componentProps: DropdownProps): ReactElement {
  return <AntDropdown {...componentProps} />;
}
