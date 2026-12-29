import { Tag as AntTag } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type TagProps = ComponentProps<typeof AntTag>;

export function Tag(componentProps: TagProps): ReactElement {
  return <AntTag {...componentProps} />;
}
