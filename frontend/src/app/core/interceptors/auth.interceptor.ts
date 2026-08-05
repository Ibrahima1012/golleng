import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, switchMap, throwError } from 'rxjs';
import { Router } from '@angular/router';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const http = inject(HttpClient);
  const router = inject(Router);
  const token = localStorage.getItem('access_token');

  const requeteAvecToken = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(requeteAvecToken).pipe(
    catchError((erreur: HttpErrorResponse) => {
      if (erreur.status === 401 && !req.url.includes('token/refresh') && !req.url.includes('login')) {
        const refreshToken = localStorage.getItem('refresh_token');
        if (refreshToken) {
          return http.post<{ access: string }>('http://127.0.0.1:8000/api/auth/token/refresh/', { refresh: refreshToken }).pipe(
            switchMap((reponse) => {
              localStorage.setItem('access_token', reponse.access);
              const requeteRenouvelee = req.clone({ setHeaders: { Authorization: `Bearer ${reponse.access}` } });
              return next(requeteRenouvelee);
            }),
            catchError(() => {
              localStorage.clear();
              router.navigate(['/login']);
              return throwError(() => erreur);
            })
          );
        } else {
          localStorage.clear();
          router.navigate(['/login']);
        }
      }
      return throwError(() => erreur);
    })
  );
};