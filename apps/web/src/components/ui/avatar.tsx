import { Avatar as AntAvatar } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type AvatarProps = ComponentProps<typeof AntAvatar>;

export function Avatar(componentProps: AvatarProps): ReactElement {
  return <AntAvatar {...componentProps} />;
}
