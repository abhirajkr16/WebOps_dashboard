import { PageCategory, PagePriority } from './page.model';

export interface AnalyticsOverview {
  totalPages: number;
  published: number;
  publishedRate: number;
  pendingReview: number;
  highPriority: number;
}

export interface CategoryDistributionItem {
  category: PageCategory;
  count: number;
}

export interface PriorityDistributionItem {
  priority: PagePriority;
  count: number;
}

export interface AnalyticsDistribution {
  categoryDistribution: CategoryDistributionItem[];
  priorityDistribution: PriorityDistributionItem[];
}

export type AnalyticsTrendRange = '7d' | '15d' | '30d' | '1y';

export interface AnalyticsTrendItem {
  date: string;
  count: number;
}
