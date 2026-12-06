import { DecimalPipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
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
import { Subject, catchError, of, switchMap, tap } from 'rxjs';

import { AnalyticsOverview as AnalyticsOverviewModel } from '../../../../shared/models/analytics.model';
import { AnalyticsService } from '../../services/analytics.service';

@Component({
  selector: 'app-analytics-overview',
  imports: [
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

  private readonly loadTrigger$ = new Subject<void>();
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

    this.loadOverview();
  }

  loadOverview(): void {
    this.loadTrigger$.next();
  }
}
