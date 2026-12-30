import { Table as AntTable } from 'antd';
import type { TableProps as AntTableProps } from 'antd';
import type { AnyObject } from 'antd/es/_util/type';
import type { ReactElement } from 'react';

export type { TableColumnsType } from 'antd';

export type TableProps<RecordType extends AnyObject = AnyObject> =
  AntTableProps<RecordType>;

export function Table<RecordType extends AnyObject = AnyObject>(
  componentProps: TableProps<RecordType>,
): ReactElement {
  return <AntTable<RecordType> {...componentProps} />;
}
