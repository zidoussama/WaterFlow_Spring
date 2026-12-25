import { Routes } from '@angular/router';
import { Dashboard } from './pages/dashboard/dashboard';
import { Reservoirs } from './pages/reservoirs/reservoirs';
import { WaterMeasurements } from './pages/water-measurements/water-measurements';
import { Regions } from './pages/regions/regions';
import { DistributionPlans } from './pages/distribution-plans/distribution-plans';
import { AllocationManagement } from './pages/allocation-management/allocation-management';
import { Notifications } from './pages/notifications/notifications';

export const routes: Routes = [
  { path: 'dashboard', component: Dashboard },
  { path: 'reservoirs', component: Reservoirs },
  { path: 'water-measurements', component: WaterMeasurements },
  { path: 'regions', component: Regions },
  { path: 'distribution-plans', component: DistributionPlans },
  { path: 'allocation-management', component: AllocationManagement },
  { path: 'notifications', component: Notifications },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
];
