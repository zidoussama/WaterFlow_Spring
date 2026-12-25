import { Routes } from '@angular/router';
import { Dashboard } from './pages/dashboard/dashboard';
import { Reservoirs } from './pages/reservoirs/reservoirs';

export const routes: Routes = [
  { path: 'dashboard', component: Dashboard },
  { path: 'reservoirs', component: Reservoirs },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
];
