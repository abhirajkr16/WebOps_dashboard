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

export interface DashboardActivity {
  date: string;
  count: number;
}