import { DecimalPipe } from '@angular/common';
import {
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import {
  LucideArrowRight,
  LucideCircleCheck,
  LucideClock,
  LucideLayers,
  LucideRefreshCw,
  LucideTriangleAlert,
} from '@lucide/angular';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { Subject, catchError, of, switchMap, tap } from 'rxjs';

import {
  AnalyticsDistribution,
  AnalyticsOverview as AnalyticsOverviewModel,
  AnalyticsTrendItem,
  AnalyticsTrendRange,
} from '../../../../shared/models/analytics.model';
import { AnalyticsService } from '../../services/analytics.service';
import {
  TREND_RANGE_OPTIONS,
  createCategoryBarData,
  createCategoryBarOptions,
  createPriorityDoughnutData,
  createPriorityDoughnutOptions,
  createTrendsLineData,
  createTrendsLineOptions,
} from './analytics-charts.config';

@Component({
  selector: 'app-analytics-overview',
  imports: [
    BaseChartDirective,
    DecimalPipe,
    RouterLink,
    LucideLayers,
    LucideCircleCheck,
    LucideClock,
    LucideTriangleAlert,
    LucideRefreshCw,
    LucideArrowRight,
  ],
  templateUrl: './analytics-overview.html',
  styleUrl: './analytics-overview.css',
})
export class AnalyticsOverview implements OnInit {
  overview = signal<AnalyticsOverviewModel | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);

  distribution = signal<AnalyticsDistribution | null>(null);
  distributionLoading = signal(true);
  distributionError = signal<string | null>(null);

  selectedTrendRange = signal<AnalyticsTrendRange>('7d');
  trends = signal<AnalyticsTrendItem[]>([]);
  trendsLoading = signal(true);
  trendsError = signal<string | null>(null);
  hasTrendActivity = computed(() =>
    this.trends().some((item) => item.count > 0),
  );
  readonly trendRangeOptions = TREND_RANGE_OPTIONS;

  hasCategoryData = computed(() =>
    (this.distribution()?.categoryDistribution ?? []).some((i) => i.count > 0),
  );
  totalPriorityPages = computed(() =>
    (this.distribution()?.priorityDistribution ?? []).reduce(
      (sum, item) => sum + item.count,
      0,
    ),
  );
  priorityCounts = computed(() => {
    const map = new Map(
      (this.distribution()?.priorityDistribution ?? []).map((i) => [
        i.priority,
        i.count,
      ]),
    );
    return {
      low: map.get('low') ?? 0,
      medium: map.get('medium') ?? 0,
      high: map.get('high') ?? 0,
    };
  });

  categoryChartData: ChartConfiguration<'bar'>['data'] =
    createCategoryBarData();
  categoryChartOptions: ChartOptions<'bar'> = createCategoryBarOptions();

  priorityChartData: ChartConfiguration<'doughnut'>['data'] =
    createPriorityDoughnutData();
  priorityChartOptions: ChartOptions<'doughnut'> =
    createPriorityDoughnutOptions();

  trendsChartData: ChartConfiguration<'line'>['data'] = createTrendsLineData();
  trendsChartOptions: ChartOptions<'line'> = createTrendsLineOptions(() =>
    this.trends().map((item) => item.date),
  );

  private readonly loadTrigger$ = new Subject<void>();
  private readonly distributionTrigger$ = new Subject<void>();
  private readonly trendsTrigger$ = new Subject<AnalyticsTrendRange>();
  private readonly destroyRef = inject(DestroyRef);
  private readonly analyticsService = inject(AnalyticsService);

  ngOnInit(): void {
    this.loadTrigger$
      .pipe(
        tap(() => {
          this.loading.set(true);
          this.error.set(null);
        }),
        switchMap(() =>
          this.analyticsService.getOverview().pipe(
            catchError(() => {
              this.error.set(
                'Unable to load analytics overview. Please try again.',
              );
              this.loading.set(false);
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
        this.overview.set(response.data);
        this.loading.set(false);
      });

    this.distributionTrigger$
      .pipe(
        tap(() => {
          this.distributionLoading.set(true);
          this.distributionError.set(null);
        }),
        switchMap(() =>
          this.analyticsService.getDistribution().pipe(
            catchError(() => {
              this.distributionError.set(
                'Unable to load distribution metrics. Please try again.',
              );
              this.distributionLoading.set(false);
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
        this.distribution.set(response.data);
        this.categoryChartData = createCategoryBarData(
          response.data.categoryDistribution,
        );
        this.priorityChartData = createPriorityDoughnutData(
          response.data.priorityDistribution,
        );
        this.distributionLoading.set(false);
      });

    this.trendsTrigger$
      .pipe(
        tap(() => {
          this.trendsLoading.set(true);
          this.trendsError.set(null);
        }),
        switchMap((range) =>
          this.analyticsService.getTrends(range).pipe(
            catchError(() => {
              this.trendsError.set(
                'Unable to load page creation trends. Please try again.',
              );
              this.trendsLoading.set(false);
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
        this.trends.set(response.data);
        this.trendsChartData = createTrendsLineData(
          response.data,
          this.selectedTrendRange(),
        );
        this.trendsLoading.set(false);
      });

    this.loadOverview();
    this.loadDistribution();
    this.loadTrends();
  }

  loadOverview(): void {
    this.loadTrigger$.next();
  }

  loadDistribution(): void {
    this.distributionTrigger$.next();
  }

  onTrendRangeChange(range: AnalyticsTrendRange): void {
    if (range === this.selectedTrendRange() && !this.trendsError()) {
      return;
    }
    this.selectedTrendRange.set(range);
    this.trendsTrigger$.next(range);
  }

  loadTrends(): void {
    this.trendsTrigger$.next(this.selectedTrendRange());
  }
}
