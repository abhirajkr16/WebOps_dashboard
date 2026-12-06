import { ChartConfiguration, ChartOptions } from 'chart.js';

import {
  AnalyticsTrendItem,
  AnalyticsTrendRange,
  CategoryDistributionItem,
  PriorityDistributionItem,
} from '../../../../shared/models/analytics.model';
import { PageCategory, PagePriority } from '../../../../shared/models/page.model';

const CATEGORY_LABELS: Record<PageCategory, string> = {
  general: 'General',
  marketing: 'Marketing',
  hr: 'HR',
  legal: 'Legal',
  product: 'Product',
  support: 'Support',
};

const PRIORITY_LABELS: Record<PagePriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export function createCategoryBarData(
  items: CategoryDistributionItem[] = [],
): ChartConfiguration<'bar'>['data'] {
  return {
    labels: items.map((item) => CATEGORY_LABELS[item.category] ?? item.category),
    datasets: [
      {
        label: 'Pages',
        data: items.map((item) => item.count),
        backgroundColor: '#4F46E5',
        hoverBackgroundColor: '#4338CA',
        borderRadius: 6,
        borderSkipped: false,
        barPercentage: 0.62,
        categoryPercentage: 0.72,
        maxBarThickness: 38,
      },
    ],
  };
}

export function createCategoryBarOptions(): ChartOptions<'bar'> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 240 },
    interaction: { mode: 'nearest', intersect: true },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0F172A',
        titleColor: '#F8FAFC',
        bodyColor: '#E2E8F0',
        padding: 10,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          label: (ctx) => {
            const count = Number(ctx.raw ?? 0);
            return `${count} ${count === 1 ? 'page' : 'pages'}`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: '#64748B', font: { size: 11.5 }, maxRotation: 0 },
      },
      y: {
        beginAtZero: true,
        border: { display: false },
        grid: { color: '#F1F5F9' },
        ticks: { precision: 0, color: '#94A3B8', font: { size: 11 } },
      },
    },
  };
}

export function createPriorityDoughnutData(
  items: PriorityDistributionItem[] = [],
): ChartConfiguration<'doughnut'>['data'] {
  const counts = new Map(items.map((item) => [item.priority, item.count]));

  return {
    labels: [PRIORITY_LABELS.low, PRIORITY_LABELS.medium, PRIORITY_LABELS.high],
    datasets: [
      {
        data: [
          counts.get('low') ?? 0,
          counts.get('medium') ?? 0,
          counts.get('high') ?? 0,
        ],
        backgroundColor: ['#94A3B8', '#F59E0B', '#EF4444'],
        hoverBackgroundColor: ['#64748B', '#D97706', '#DC2626'],
        borderColor: '#FFFFFF',
        borderWidth: 3,
        borderRadius: 4,
        spacing: 2,
        hoverOffset: 6,
      },
    ],
  };
}

export function createPriorityDoughnutOptions(): ChartOptions<'doughnut'> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    animation: { duration: 240 },
    layout: { padding: 6 },
    plugins: {
      legend: { display: false },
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
            return ` ${ctx.label}: ${count} ${count === 1 ? 'page' : 'pages'}`;
          },
        },
      },
    },
  };
}

export const TREND_RANGE_OPTIONS: ReadonlyArray<{
  value: AnalyticsTrendRange;
  label: string;
}> = [
  { value: '7d', label: '7 Days' },
  { value: '15d', label: '15 Days' },
  { value: '30d', label: '30 Days' },
  { value: '1y', label: '1 Year' },
];

function parseIsoDate(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

function formatTrendAxisLabel(
  dateKey: string,
  range: AnalyticsTrendRange,
): string {
  const date = parseIsoDate(dateKey);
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

function formatTrendTooltipDate(dateKey: string): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(parseIsoDate(dateKey));
}

export function createTrendsLineData(
  items: AnalyticsTrendItem[] = [],
  range: AnalyticsTrendRange = '7d',
): ChartConfiguration<'line'>['data'] {
  const isYearly = range === '1y';

  return {
    labels: items.map((item) => formatTrendAxisLabel(item.date, range)),
    datasets: [
      {
        label: 'Pages created',
        data: items.map((item) => item.count),
        borderColor: '#4F46E5',
        backgroundColor: 'rgba(79, 70, 229, 0.08)',
        borderWidth: 2,
        fill: true,
        tension: 0.35,
        pointRadius: isYearly ? 0 : 3,
        pointHoverRadius: 5.5,
        pointHitRadius: 10,
        pointBackgroundColor: '#FFFFFF',
        pointBorderColor: '#4F46E5',
        pointBorderWidth: 2,
      },
    ],
  };
}

export function createTrendsLineOptions(
  getRawDates: () => string[] = () => [],
): ChartOptions<'line'> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 240 },
    interaction: { mode: 'nearest', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0F172A',
        titleColor: '#F8FAFC',
        bodyColor: '#E2E8F0',
        padding: 10,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          title: (items) => {
            const index = items[0]?.dataIndex ?? -1;
            const rawDate = getRawDates()[index];
            return rawDate
              ? formatTrendTooltipDate(rawDate)
              : (items[0]?.label ?? '');
          },
          label: (ctx) => {
            const count = Number(ctx.raw ?? 0);
            return `${count} ${count === 1 ? 'page' : 'pages'} created`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: {
          color: '#64748B',
          font: { size: 11 },
          autoSkip: true,
          maxTicksLimit: 12,
          maxRotation: 0,
        },
      },
      y: {
        beginAtZero: true,
        border: { display: false },
        grid: { color: '#F1F5F9' },
        ticks: { precision: 0, color: '#94A3B8', font: { size: 11 } },
      },
    },
  };
}
