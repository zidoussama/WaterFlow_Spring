import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import Cookies from 'js-cookie';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  return Cookies.get('token') ? true : router.createUrlTree(['/login']);
};

export const loginGuard: CanActivateFn = () => {
  const router = inject(Router);
  return Cookies.get('token') ? router.createUrlTree(['/dashboard']) : true;
};
