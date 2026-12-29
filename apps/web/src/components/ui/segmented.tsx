import { Segmented as AntSegmented } from 'antd';
import type { SegmentedProps as AntSegmentedProps } from 'antd';
import type { ReactElement } from 'react';

export type SegmentedProps<ValueType extends string | number = string | number> =
  AntSegmentedProps<ValueType>;

export function Segmented<ValueType extends string | number = string | number>(
  componentProps: SegmentedProps<ValueType>,
): ReactElement {
  return <AntSegmented<ValueType> {...componentProps} />;
}
