import { ChartConfiguration, ChartOptions } from 'chart.js';

import {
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
