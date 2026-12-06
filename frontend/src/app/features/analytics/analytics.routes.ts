import { Routes } from '@angular/router';

export const ANALYTICS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/analytics-overview/analytics-overview').then(
        (module) => module.AnalyticsOverview,
      ),
  },
];
