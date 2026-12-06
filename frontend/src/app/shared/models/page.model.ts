
export type PageCategory =
  | 'general'
  | 'marketing'
  | 'hr'
  | 'legal'
  | 'product'
  | 'support';

export type PageStatus =
  | 'draft'
  | 'in_review'
  | 'published'
  | 'archived';

export type PagePriority = 'low' | 'medium' | 'high';

export interface Page {
  _id: string;
  title: string;
  slug: string;
  category: PageCategory;
  description?: string;
  status: PageStatus;
  priority: PagePriority;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePageDto {
  title: string;
  slug: string;
  category: PageCategory;
  description?: string;
  status: PageStatus;
  priority: PagePriority;
}

export type UpdatePageDto = Partial<CreatePageDto>;
export interface PagesQuery {
  page: number;
  limit: number;
  q?: string;
  status?: PageStatus;
  category?: PageCategory;
  priority?: PagePriority;
  sortBy: 'title' | 'createdAt' | 'updatedAt';
  sortOrder: 'asc' | 'desc';
}
