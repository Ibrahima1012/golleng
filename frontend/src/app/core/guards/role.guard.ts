import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGerantGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.peutGerer()) {
    return true;
  }

  router.navigate(['/dashboard'], { queryParams: { acces_refuse: '1' } });
  return false;
};