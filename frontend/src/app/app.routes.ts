
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    loadChildren: () =>
      import('./features/dashboard/dashboard.routes').then(
        (module) => module.DASHBOARD_ROUTES,
      ),
  },
  {
    path: 'pages',
    loadComponent: () =>
      import('./features/pages/components/pages-list/pages-list').then(
        (module) => module.PagesList,
      ),
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
