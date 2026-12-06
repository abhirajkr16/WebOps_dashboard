
import { Component, OnInit, signal } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { forkJoin } from 'rxjs';

import { DashboardService } from '../../services/dashboard.service';
import {
  DashboardActivity,
  DashboardSummary,
} from '../../../../shared/models/dashboard.model';

@Component({
  selector: 'app-dashboard',
  imports: [BaseChartDirective],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  summary = signal<DashboardSummary | null>(null);
  activity = signal<DashboardActivity[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  lineChartData: ChartConfiguration<'line'>['data'] = {
    labels: [],
    datasets: [
      {
        label: 'Pages created',
        data: [],
        borderColor: '#3B5BDB',
        backgroundColor: 'rgba(59, 91, 219, 0.12)',
        fill: true,
        tension: 0.35,
        pointRadius: 3,
        pointHoverRadius: 5,
      },
    ],
  };

  lineChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      x: {
        grid: { display: false },
      },
      y: {
        beginAtZero: true,
        ticks: { precision: 0 },
      },
    },
  };

  doughnutChartData: ChartConfiguration<'doughnut'>['data'] = {
    labels: ['Published', 'Draft', 'In Review', 'Archived'],
    datasets: [
      {
        data: [],
        backgroundColor: ['#10B981', '#F59E0B', '#3B5BDB', '#94A3B8'],
        borderWidth: 0,
        hoverOffset: 5,
      },
    ],
  };

  doughnutChartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    plugins: {
      legend: {
        display: false,
      },
    },
  };

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading.set(true);
    this.error.set(null);

    forkJoin({
      summary: this.dashboardService.getSummary(),
      activity: this.dashboardService.getActivity(),
    }).subscribe({
      next: ({ summary, activity }) => {
        this.summary.set(summary.data);
        this.activity.set(activity.data);

        this.updateCharts(summary.data, activity.data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Unable to load dashboard data. Please try again.');
        this.loading.set(false);
      },
    });
  }

  private updateCharts(
    summary: DashboardSummary,
    activity: DashboardActivity[],
  ): void {
    const statusCounts = new Map(
      summary.statusDistribution.map((item) => [item.status, item.count]),
    );

    this.doughnutChartData = {
      ...this.doughnutChartData,
      datasets: [
        {
          ...this.doughnutChartData.datasets[0],
          data: [
            statusCounts.get('published') ?? 0,
            statusCounts.get('draft') ?? 0,
            statusCounts.get('in_review') ?? 0,
            statusCounts.get('archived') ?? 0,
          ],
        },
      ],
    };

    this.lineChartData = {
      ...this.lineChartData,
      labels: activity.map((item) => item.date),
      datasets: [
        {
          ...this.lineChartData.datasets[0],
          data: activity.map((item) => item.count),
        },
      ],
    };
  }
}
