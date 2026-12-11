export type DateRange = '7d' | '30d' | '90d' | '365d';

export type SortDirection = 'asc' | 'desc';

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface ListParams {
  page: number;
  pageSize: number;
  search?: string;
}

export interface Option<T extends string = string> {
  value: T;
  label: string;
}
