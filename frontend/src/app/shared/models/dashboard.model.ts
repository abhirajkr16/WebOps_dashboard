import { PageStatus } from './page.model';

export interface DashboardSummary {
  totalPages: number;
  published: number;
  draft: number;
  inReview: number;
  archived: number;
  statusDistribution: StatusDistribution[];
}

export interface StatusDistribution {
  status: PageStatus;
  count: number;
}

export type ActivityRange = '7d' | '15d' | '30d' | '1y';

export interface DashboardActivity {
  date: string;
  count: number;
}