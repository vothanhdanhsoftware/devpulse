import { Popover as AntPopover } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type PopoverProps = ComponentProps<typeof AntPopover>;

export function Popover(componentProps: PopoverProps): ReactElement {
  return <AntPopover {...componentProps} />;
}
