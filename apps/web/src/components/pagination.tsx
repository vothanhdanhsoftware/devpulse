import type { ReactElement } from 'react';
import { Pagination, Text } from './ui';
import type { PaginationComponentProps } from './pagination.types';

const DEFAULT_PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

export function PaginationComponent({
  currentPage,
  pageSize,
  total,
  onChange,
  summary,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
}: PaginationComponentProps): ReactElement | null {
  if (total === 0) {
    return null;
  }

  return (
    <div
      className={`mt-4 flex flex-wrap items-center gap-3 ${
        summary ? 'justify-between' : 'justify-end'
      }`}
    >
      {summary && (
        <Text type="secondary" className="whitespace-nowrap text-xs">
          {summary}
        </Text>
      )}
      <Pagination
        current={currentPage}
        pageSize={pageSize}
        total={total}
        showSizeChanger
        showQuickJumper
        pageSizeOptions={pageSizeOptions}
        onChange={onChange}
      />
    </div>
  );
}
