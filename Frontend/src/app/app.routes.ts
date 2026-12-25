import { Routes } from '@angular/router';
import { Dashboard } from './pages/dashboard/dashboard';
import { Reservoirs } from './pages/reservoirs/reservoirs';
import { WaterMeasurements } from './pages/water-measurements/water-measurements';
import { Regions } from './pages/regions/regions';

export const routes: Routes = [
  { path: 'dashboard', component: Dashboard },
  { path: 'reservoirs', component: Reservoirs },
  { path: 'water-measurements', component: WaterMeasurements },
  { path: 'regions', component: Regions },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
];
