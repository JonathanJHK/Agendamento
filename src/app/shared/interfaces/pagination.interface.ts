export interface Pagination {
  first: number;
  rows: number;
  page?: number;
  pageCount?: number;
  totalElements: number;
  sortField?: string;
  sortDirection?: string;
}
