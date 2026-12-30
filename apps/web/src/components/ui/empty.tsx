import { Empty as AntEmpty } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type EmptyProps = ComponentProps<typeof AntEmpty>;

export function Empty(componentProps: EmptyProps): ReactElement {
  return <AntEmpty {...componentProps} />;
}

export const EMPTY_IMAGE_SIMPLE = AntEmpty.PRESENTED_IMAGE_SIMPLE;
