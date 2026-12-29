import { Pagination as AntPagination } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type PaginationProps = ComponentProps<typeof AntPagination>;

export function Pagination(componentProps: PaginationProps): ReactElement {
  return <AntPagination {...componentProps} />;
}
