export interface PaginationComponentProps {
  currentPage: number;
  pageSize: number;
  total: number;
  onChange: (page: number, pageSize: number) => void;
  summary?: string;
  pageSizeOptions?: number[];
}
