import { Routes } from '@angular/router';
import { Dashboard } from './pages/dashboard/dashboard';
import { Reservoirs } from './pages/reservoirs/reservoirs';
import { WaterMeasurements } from './pages/water-measurements/water-measurements';

export const routes: Routes = [
  { path: 'dashboard', component: Dashboard },
  { path: 'reservoirs', component: Reservoirs },
  { path: 'water-measurements', component: WaterMeasurements },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
];
