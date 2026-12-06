import { ActiveElement, ChartConfiguration, ChartEvent, ChartOptions } from 'chart.js';

import {
  ActivityRange,
  DashboardActivity,
  DashboardSummary,
} from '../../../../shared/models/dashboard.model';

export const ACTIVITY_RANGE_OPTIONS: ReadonlyArray<{
  value: ActivityRange;
  label: string;
}> = [
  { value: '7d', label: 'Last 7 Days' },
  { value: '15d', label: 'Last 15 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: '1y', label: 'Last 1 Year' },
];

const DOUGHNUT_LABELS = ['Published', 'Draft', 'In Review', 'Archived'];
const DOUGHNUT_COLORS = ['#10B981', '#F59E0B', '#4F46E5', '#94A3B8'];

const setPointerOnHover = (event: ChartEvent, elements: ActiveElement[]): void => {
  const target = event.native?.target as HTMLElement | null;
  if (target) {
    target.style.cursor = elements.length > 0 ? 'pointer' : 'default';
  }
};

export function createDoughnutChartData(
  summary?: DashboardSummary,
): ChartConfiguration<'doughnut'>['data'] {
  const counts = new Map(
    (summary?.statusDistribution ?? []).map((item) => [item.status, item.count]),
  );

  return {
    labels: DOUGHNUT_LABELS,
    datasets: [
      {
        data: summary
          ? [
              counts.get('published') ?? 0,
              counts.get('draft') ?? 0,
              counts.get('in_review') ?? 0,
              counts.get('archived') ?? 0,
            ]
          : [],
        backgroundColor: DOUGHNUT_COLORS,
        hoverBackgroundColor: ['#059669', '#D97706', '#4338CA', '#64748B'],
        borderColor: '#FFFFFF',
        borderWidth: 3,
        borderRadius: 4,
        spacing: 2,
        hoverOffset: 6,
      },
    ],
  };
}

export function createDoughnutChartOptions(): ChartOptions<'doughnut'> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    animation: {
      duration: 250,
    },
    layout: {
      padding: 6,
    },
    onHover: setPointerOnHover,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#0F172A',
        titleColor: '#F8FAFC',
        bodyColor: '#E2E8F0',
        padding: 10,
        cornerRadius: 8,
        usePointStyle: true,
        boxWidth: 8,
        boxHeight: 8,
        callbacks: {
          label: (ctx) => {
            const count = Number(ctx.raw ?? 0);
            const noun = count === 1 ? 'page' : 'pages';
            return ` ${ctx.label}: ${count} ${noun}`;
          },
        },
      },
    },
  };
}

function parseBucketDate(dateKey: string, range: ActivityRange): Date {
  if (range === '1y') {
    const [year, month] = dateKey.split('-').map(Number);
    return new Date(year, (month || 1) - 1, 1);
  }
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

function formatAxisLabel(dateKey: string, range: ActivityRange): string {
  const date = parseBucketDate(dateKey, range);
  if (range === '1y') {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      year: '2-digit',
    }).format(date);
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(date);
}

function formatTooltipDate(dateKey: string, range: ActivityRange): string {
  const date = parseBucketDate(dateKey, range);
  if (range === '1y') {
    return new Intl.DateTimeFormat('en-US', {
      month: 'long',
      year: 'numeric',
    }).format(date);
  }
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function createActivityBarChartData(
  activity: DashboardActivity[],
  range: ActivityRange,
): ChartConfiguration<'bar'>['data'] {
  return {
    labels: activity.map((item) => formatAxisLabel(item.date, range)),
    datasets: [
      {
        label: 'Created',
        data: activity.map((item) => item.count),
        backgroundColor: '#10B981',
        hoverBackgroundColor: '#059669',
        borderRadius: 6,
        borderSkipped: false,
        barPercentage: 0.65,
        categoryPercentage: 0.72,
        maxBarThickness: 32,
      },
    ],
  };
}

export function createActivityBarChartOptions(
  getRawDates: () => string[],
  getRange: () => ActivityRange,
): ChartOptions<'bar'> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 240,
    },
    interaction: {
      mode: 'nearest',
      intersect: true,
    },
    onHover: setPointerOnHover,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#0F172A',
        titleColor: '#F8FAFC',
        bodyColor: '#E2E8F0',
        padding: 10,
        cornerRadius: 8,
        usePointStyle: true,
        boxWidth: 8,
        boxHeight: 8,
        callbacks: {
          title: (items) => {
            const index = items[0]?.dataIndex ?? -1;
            const rawDate = getRawDates()[index];
            return rawDate ? formatTooltipDate(rawDate, getRange()) : '';
          },
          label: (ctx) => {
            const count = Number(ctx.raw ?? 0);
            const noun = count === 1 ? 'page' : 'pages';
            return ` ${ctx.dataset.label}: ${count} ${noun} created`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: {
          color: '#94A3B8',
          font: { size: 11 },
          autoSkip: true,
          maxRotation: 0,
        },
      },
      y: {
        beginAtZero: true,
        border: { display: false },
        grid: {
          color: '#F1F5F9',
        },
        ticks: {
          precision: 0,
          color: '#94A3B8',
          font: { size: 11 },
        },
      },
    },
  };
}
