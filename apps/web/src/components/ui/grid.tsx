import { Col as AntCol, Row as AntRow } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type RowProps = ComponentProps<typeof AntRow>;
export type ColProps = ComponentProps<typeof AntCol>;

export function Row(componentProps: RowProps): ReactElement {
  return <AntRow {...componentProps} />;
}

export function Col(componentProps: ColProps): ReactElement {
  return <AntCol {...componentProps} />;
}
