import type { Request } from 'express';

export interface ApiSuccess<T> {
  success: true;
  data: T;
  message: string;
}

export interface ApiFailure {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export type DateRange = '7d' | '30d' | '90d' | '365d';

export interface AuthUserContext {
  id: string;
  name: string;
  email: string;
  username: string;
  githubId: string | null;
  githubUsername: string | null;
  avatarUrl: string | null;
  provider: 'email' | 'github';
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUserContext;
}
