import { Space as AntSpace } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type SpaceProps = ComponentProps<typeof AntSpace>;

export function Space(componentProps: SpaceProps): ReactElement {
  return <AntSpace {...componentProps} />;
}
