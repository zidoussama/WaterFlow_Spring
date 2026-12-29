import { Routes } from '@angular/router';
import { Dashboard } from './pages/dashboard/dashboard';
import { Reservoirs } from './pages/reservoirs/reservoirs';
import { WaterMeasurements } from './pages/water-measurements/water-measurements';
import { Regions } from './pages/regions/regions';
import { Notifications } from './pages/notifications/notifications';
import { Login } from './pages/login/login';
import { authGuard, loginGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: Login, canActivate: [loginGuard] },
  { path: 'dashboard', component: Dashboard, canActivate: [authGuard] },
  { path: 'reservoirs', component: Reservoirs, canActivate: [authGuard] },
  { path: 'water-measurements', component: WaterMeasurements, canActivate: [authGuard] },
  { path: 'regions', component: Regions, canActivate: [authGuard] },
  {
    path: 'distribution-plans',
    loadComponent: () => import('./pages/distribution-plans/distribution-plans').then(module => module.DistributionPlans),
    canActivate: [authGuard],
  },
  {
    path: 'allocation-management',
    loadComponent: () => import('./pages/allocation-management/allocation-management').then(module => module.AllocationManagement),
    canActivate: [authGuard],
  },
  { path: 'notifications', component: Notifications, canActivate: [authGuard] },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
];
