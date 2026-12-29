import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { hasAuthSession } from '../services/auth-tokens';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  return hasAuthSession() ? true : router.createUrlTree(['/login']);
};

export const loginGuard: CanActivateFn = () => {
  const router = inject(Router);
  return hasAuthSession() ? router.createUrlTree(['/dashboard']) : true;
};
