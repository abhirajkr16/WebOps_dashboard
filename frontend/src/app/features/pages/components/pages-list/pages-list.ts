import { DatePipe, TitleCasePipe } from '@angular/common';
import {
  Component,
  DestroyRef,
  HostListener,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormBuilder,
  FormControl,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  LucideArrowDown,
  LucideArrowUp,
  LucideArrowUpDown,
  LucideCheck,
  LucideChevronDown,
  LucideChevronLeft,
  LucideChevronRight,
  LucidePencil,
  LucidePlus,
  LucideRefreshCw,
  LucideRotateCcw,
  LucideSearch,
  LucideTrash,
  LucideX,
} from '@lucide/angular';
import {
  BehaviorSubject,
  catchError,
  debounceTime,
  distinctUntilChanged,
  finalize,
  map,
  of,
  switchMap,
} from 'rxjs';

import { DashboardRefreshService } from '../../../../core/services/dashboard-refresh.service';
import { PaginationMeta } from '../../../../shared/models/api-response.model';
import {
  Page,
  PageCategory,
  PagePriority,
  PageStatus,
  PagesQuery,
} from '../../../../shared/models/page.model';
import { PagesService } from '../../services/pages.service';

type FilterDropdown = 'status' | 'category' | 'priority';

const DEFAULT_QUERY: PagesQuery = {
  page: 1,
  limit: 10,
  sortBy: 'updatedAt',
  sortOrder: 'desc',
};

const STATUS_LABELS: Record<PageStatus, string> = {
  draft: 'Draft',
  in_review: 'In Review',
  published: 'Published',
  archived: 'Archived',
};

@Component({
  selector: 'app-pages-list',
  imports: [
    ReactiveFormsModule,
    DatePipe,
    TitleCasePipe,
    LucidePlus,
    LucideSearch,
    LucideX,
    LucideChevronDown,
    LucideCheck,
    LucideRotateCcw,
    LucideRefreshCw,
    LucideArrowUp,
    LucideArrowDown,
    LucideArrowUpDown,
    LucidePencil,
    LucideTrash,
    LucideChevronLeft,
    LucideChevronRight,
  ],
  templateUrl: './pages-list.html',
  styleUrl: './pages-list.css',
})
export class PagesList implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dashboardRefresh = inject(DashboardRefreshService);

  readonly pages = signal<Page[]>([]);
  readonly meta = signal<PaginationMeta | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly editingPage = signal<Page | null>(null);
  readonly creatingPage = signal(false);
  readonly createError = signal<string | null>(null);
  readonly editLoading = signal(false);
  readonly saving = signal(false);
  readonly editError = signal<string | null>(null);
  readonly deletingPage = signal<Page | null>(null);
  readonly deleteLoading = signal(false);
  readonly deleteError = signal<string | null>(null);

  readonly openDropdown = signal<FilterDropdown | null>(null);
  readonly activeStatus = signal<PageStatus | ''>('');
  readonly activeCategory = signal<PageCategory | ''>('');
  readonly activePriority = signal<PagePriority | ''>('');
  readonly searchTerm = signal('');

  readonly hasActiveFilters = computed(() =>
    Boolean(
      this.activeStatus() ||
        this.activeCategory() ||
        this.activePriority() ||
        this.searchTerm().trim(),
    ),
  );

  private readonly fb = inject(FormBuilder);

  readonly editForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(120)]],
    slug: [
      '',
      [
        Validators.required,
        Validators.maxLength(140),
        Validators.pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
      ],
    ],
    category: ['general' as PageCategory, Validators.required],
    description: ['', Validators.maxLength(500)],
    status: ['draft' as PageStatus, Validators.required],
    priority: ['medium' as PagePriority, Validators.required],
  });

  readonly searchControl = new FormControl('', { nonNullable: true });

  readonly statuses: PageStatus[] = [
    'draft',
    'in_review',
    'published',
    'archived',
  ];

  readonly categories: PageCategory[] = [
    'general',
    'marketing',
    'hr',
    'legal',
    'product',
    'support',
  ];

  readonly priorities: PagePriority[] = ['low', 'medium', 'high'];

  readonly pageSizes = [10, 20, 50];

  private query: PagesQuery = { ...DEFAULT_QUERY };

  private readonly querySubject = new BehaviorSubject<PagesQuery>({
    ...DEFAULT_QUERY,
  });

  constructor(private readonly pagesService: PagesService) {}

  @HostListener('document:click')
  onDocumentClick(): void {
    if (this.openDropdown()) {
      this.openDropdown.set(null);
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.openDropdown()) {
      this.openDropdown.set(null);
    }
  }

  ngOnInit(): void {
    this.loadPages();
    this.setupSearch();

    this.route.queryParams
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        if (params['action'] === 'create') {
          this.openCreate();
          this.router.navigate([], {
            relativeTo: this.route,
            queryParams: { action: null },
            queryParamsHandling: 'merge',
            replaceUrl: true,
          });
        }
      });

    this.editForm.controls.title.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((title) => {
        const slugControl = this.editForm.controls.slug;

        if (this.creatingPage() && !slugControl.dirty) {
          const slug = title
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');

          slugControl.setValue(slug);
        }
      });
  }

  private setupSearch(): void {
    this.searchControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => this.searchTerm.set(value));

    this.searchControl.valueChanges
      .pipe(
        map((value) => value.trim()),
        debounceTime(350),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((search) => {
        this.updateQuery({
          q: search || undefined,
          page: 1,
        });
      });
  }

  private loadPages(): void {
    this.querySubject
      .pipe(
        switchMap((query) => {
          this.loading.set(true);
          this.error.set(null);

          return this.pagesService.getAllPages(query).pipe(
            catchError(() => {
              this.error.set('Unable to load pages. Please try again.');
              return of(null);
            }),
            finalize(() => this.loading.set(false)),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((response) => {
        if (!response) {
          this.pages.set([]);
          this.meta.set(null);
          return;
        }

        this.pages.set(response.data);
        this.meta.set(response.meta);
      });
  }

  private updateQuery(changes: Partial<PagesQuery>): void {
    this.query = {
      ...this.query,
      ...changes,
    };

    this.querySubject.next({ ...this.query });
  }

  toggleDropdown(name: FilterDropdown, event: MouseEvent): void {
    event.stopPropagation();
    this.openDropdown.update((current) => (current === name ? null : name));
  }

  triggerSearch(): void {
    const search = this.searchControl.value.trim();
    this.updateQuery({
      q: search || undefined,
      page: 1,
    });
  }

  clearSearch(): void {
    this.searchControl.setValue('', { emitEvent: false });
    this.searchTerm.set('');
    this.updateQuery({
      q: undefined,
      page: 1,
    });
  }

  setStatus(status: PageStatus | ''): void {
    this.activeStatus.set(status);
    this.openDropdown.set(null);
    this.updateQuery({
      status: status || undefined,
      page: 1,
    });
  }

  setCategory(category: PageCategory | ''): void {
    this.activeCategory.set(category);
    this.openDropdown.set(null);
    this.updateQuery({
      category: category || undefined,
      page: 1,
    });
  }

  setPriority(priority: PagePriority | ''): void {
    this.activePriority.set(priority);
    this.openDropdown.set(null);
    this.updateQuery({
      priority: priority || undefined,
      page: 1,
    });
  }

  clearFilters(): void {
    this.activeStatus.set('');
    this.activeCategory.set('');
    this.activePriority.set('');
    this.searchTerm.set('');
    this.searchControl.setValue('', { emitEvent: false });
    this.openDropdown.set(null);

    this.updateQuery({
      q: undefined,
      status: undefined,
      category: undefined,
      priority: undefined,
      page: 1,
    });
  }

  formatStatus(status: PageStatus): string {
    return STATUS_LABELS[status] ?? status;
  }

  setSort(sortBy: PagesQuery['sortBy']): void {
    const sortOrder =
      this.query.sortBy === sortBy && this.query.sortOrder === 'asc'
        ? 'desc'
        : 'asc';

    this.updateQuery({
      sortBy,
      sortOrder,
      page: 1,
    });
  }

  setPage(page: number): void {
    const totalPages = this.meta()?.totalPages ?? 1;

    if (page < 1 || page > totalPages || page === this.query.page) {
      return;
    }

    this.updateQuery({ page });
  }

  setPageSize(limit: number): void {
    if (!this.pageSizes.includes(limit)) {
      return;
    }

    this.updateQuery({
      limit,
      page: 1,
    });
  }

  refresh(): void {
    this.querySubject.next({ ...this.query });
  }

  openCreate(): void {
    this.creatingPage.set(true);
    this.editingPage.set(null);
    this.createError.set(null);
    this.editError.set(null);

    this.editForm.reset({
      title: '',
      slug: '',
      category: 'general',
      description: '',
      status: 'draft',
      priority: 'medium',
    });
  }

  saveCreate(): void {
    if (this.editForm.invalid || this.saving()) {
      this.editForm.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.createError.set(null);

    this.pagesService
      .createPage(this.editForm.getRawValue())
      .pipe(
        finalize(() => this.saving.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => {
          this.creatingPage.set(false);
          this.editForm.reset();
          this.updateQuery({ page: 1 });
          this.dashboardRefresh.refresh();
        },
        error: (error) => {
          this.createError.set(
            error?.error?.message || 'Unable to create page. Please try again.',
          );
        },
      });
  }

  openEdit(page: Page): void {
    this.editingPage.set(page);
    this.editLoading.set(true);
    this.editError.set(null);

    this.pagesService
      .getPageById(page._id)
      .pipe(
        finalize(() => this.editLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (response) => {
          const latestPage = response.data;

          this.editingPage.set(latestPage);

          this.editForm.reset({
            title: latestPage.title,
            slug: latestPage.slug,
            category: latestPage.category,
            description: latestPage.description ?? '',
            status: latestPage.status,
            priority: latestPage.priority,
          });
        },
        error: () => {
          this.editError.set('Unable to load page details. Please try again.');
        },
      });
  }

  closeEdit(): void {
    if (this.saving()) {
      return;
    }

    this.editingPage.set(null);
    this.creatingPage.set(false);
    this.editError.set(null);
    this.createError.set(null);
    this.editForm.reset();
  }

  saveEdit(): void {
    const page = this.editingPage();

    if (!page || this.editForm.invalid || this.saving()) {
      this.editForm.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.editError.set(null);

    this.pagesService
      .updatePage(page._id, this.editForm.getRawValue())
      .pipe(
        finalize(() => this.saving.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => {
          this.closeEdit();
          this.refresh();
          this.dashboardRefresh.refresh();
        },
        error: (error) => {
          this.editError.set(
            error?.error?.message || 'Unable to update page. Please try again.',
          );
        },
      });
  }

  openDelete(page: Page): void {
    this.deletingPage.set(page);
    this.deleteError.set(null);
  }

  closeDelete(): void {
    if (this.deleteLoading()) return;

    this.deletingPage.set(null);
    this.deleteError.set(null);
  }

  confirmDelete(): void {
    const page = this.deletingPage();

    if (!page || this.deleteLoading()) return;

    this.deleteLoading.set(true);
    this.deleteError.set(null);

    this.pagesService
      .deletePage(page._id)
      .pipe(
        finalize(() => this.deleteLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => {
          this.deletingPage.set(null);

          // Return to the previous page if its last record was deleted.
          const currentMeta = this.meta();
          const nextPage =
            currentMeta &&
            currentMeta.page > 1 &&
            currentMeta.totalRecords - 1 <=
              (currentMeta.page - 1) * currentMeta.limit
              ? currentMeta.page - 1
              : currentMeta?.page ?? 1;

          this.updateQuery({ page: nextPage });
          this.dashboardRefresh.refresh();
        },
        error: (error) => {
          this.deleteError.set(
            error?.error?.message || 'Unable to delete page. Please try again.',
          );
        },
      });
  }

  get currentPage(): number {
    return this.query.page;
  }

  get currentSort(): PagesQuery['sortBy'] {
    return this.query.sortBy;
  }

  get currentSortOrder(): PagesQuery['sortOrder'] {
    return this.query.sortOrder;
  }

  get currentPageSize(): number {
    return this.query.limit;
  }

  get startRecord(): number {
    const meta = this.meta();

    if (!meta || meta.totalRecords === 0) {
      return 0;
    }

    return (meta.page - 1) * meta.limit + 1;
  }

  get endRecord(): number {
    const meta = this.meta();

    if (!meta) {
      return 0;
    }

    return Math.min(meta.page * meta.limit, meta.totalRecords);
  }
}
