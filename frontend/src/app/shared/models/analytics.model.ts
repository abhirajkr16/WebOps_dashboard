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
