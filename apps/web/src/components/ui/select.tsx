import { Select as AntSelect } from 'antd';
import type { SelectProps as AntSelectProps } from 'antd';
import type { ReactElement } from 'react';

export type SelectProps<ValueType = unknown> = AntSelectProps<ValueType>;

export function Select<ValueType = unknown>(
  componentProps: SelectProps<ValueType>,
): ReactElement {
  return <AntSelect<ValueType> {...componentProps} />;
}
