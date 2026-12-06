import { DatePipe, TitleCasePipe } from '@angular/common';
import {
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import {
  LucideArchive,
  LucideArrowRight,
  LucideCircleCheck,
  LucideClock,
  LucideFilePen,
  LucideLayers,
  LucidePlus,
  LucideRefreshCw,
} from '@lucide/angular';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { Subject, catchError, of, switchMap, tap } from 'rxjs';

import { DashboardRefreshService } from '../../../../core/services/dashboard-refresh.service';
import {
  ActivityRange,
  DashboardActivity,
  DashboardSummary,
} from '../../../../shared/models/dashboard.model';
import { Page, PageStatus } from '../../../../shared/models/page.model';
import { PagesService } from '../../../pages/services/pages.service';
import { DashboardService } from '../../services/dashboard.service';
import {
  ACTIVITY_RANGE_OPTIONS,
  createActivityBarChartData,
  createActivityBarChartOptions,
  createDoughnutChartData,
  createDoughnutChartOptions,
} from './dashboard-charts.config';

const STATUS_LABELS: Record<PageStatus, string> = {
  published: 'Published',
  draft: 'Draft',
  in_review: 'In Review',
  archived: 'Archived',
};

@Component({
  selector: 'app-dashboard',
  imports: [
    BaseChartDirective,
    RouterLink,
    DatePipe,
    TitleCasePipe,
    LucidePlus,
    LucideArrowRight,
    LucideLayers,
    LucideCircleCheck,
    LucideFilePen,
    LucideClock,
    LucideArchive,
    LucideRefreshCw,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  summary = signal<DashboardSummary | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);

  selectedRange = signal<ActivityRange>('7d');
  activity = signal<DashboardActivity[]>([]);
  activityLoading = signal(true);
  activityError = signal<string | null>(null);
  hasActivityData = computed(() =>
    this.activity().some((item) => item.count > 0),
  );

  recentPages = signal<Page[]>([]);
  recentLoading = signal(true);
  recentError = signal<string | null>(null);

  readonly rangeOptions = ACTIVITY_RANGE_OPTIONS;

  barChartData: ChartConfiguration<'bar'>['data'] = createActivityBarChartData(
    [],
    '7d',
  );
  barChartOptions: ChartOptions<'bar'> = createActivityBarChartOptions(
    () => this.activity().map((item) => item.date),
    () => this.selectedRange(),
  );

  doughnutChartData: ChartConfiguration<'doughnut'>['data'] =
    createDoughnutChartData();
  doughnutChartOptions: ChartOptions<'doughnut'> = createDoughnutChartOptions();

  private readonly activityRequest$ = new Subject<ActivityRange>();
  private readonly destroyRef = inject(DestroyRef);
  private readonly dashboardRefresh = inject(DashboardRefreshService);
  private readonly pagesService = inject(PagesService);
  private readonly router = inject(Router);

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.activityRequest$
      .pipe(
        tap(() => {
          this.activityLoading.set(true);
          this.activityError.set(null);
        }),
        switchMap((range) =>
          this.dashboardService.getActivity(range).pipe(
            catchError(() => {
              this.activityError.set(
                'Unable to load page activity. Please try again.',
              );
              this.activityLoading.set(false);
              return of(null);
            }),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((response) => {
        if (!response) {
          return;
        }
        this.activity.set(response.data);
        this.barChartData = createActivityBarChartData(
          response.data,
          this.selectedRange(),
        );
        this.activityLoading.set(false);
      });

    this.loadDashboard();

    this.dashboardRefresh.refresh$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.loadDashboard());
  }

  loadDashboard(): void {
    if (!this.summary()) {
      this.loading.set(true);
    }
    this.error.set(null);

    this.dashboardService
      .getSummary()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.summary.set(response.data);
          this.doughnutChartData = createDoughnutChartData(response.data);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Unable to load dashboard data. Please try again.');
          this.loading.set(false);
        },
      });

    this.activityRequest$.next(this.selectedRange());
    this.loadRecentPages();
  }

  onRangeChange(range: ActivityRange): void {
    if (range === this.selectedRange() && !this.activityError()) {
      return;
    }
    this.selectedRange.set(range);
    this.activityRequest$.next(range);
  }

  retryActivity(): void {
    this.activityRequest$.next(this.selectedRange());
  }

  loadRecentPages(): void {
    this.recentLoading.set(true);
    this.recentError.set(null);

    this.pagesService
      .getAllPages({
        page: 1,
        limit: 4,
        sortBy: 'updatedAt',
        sortOrder: 'desc',
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.recentPages.set(response.data.slice(0, 4));
          this.recentLoading.set(false);
        },
        error: () => {
          this.recentError.set('Unable to load recent pages.');
          this.recentLoading.set(false);
        },
      });
  }

  openCreatePage(): void {
    this.router.navigate(['/pages'], {
      queryParams: { action: 'create' },
    });
  }

  formatStatus(status: PageStatus): string {
    return STATUS_LABELS[status] ?? status;
  }
}
