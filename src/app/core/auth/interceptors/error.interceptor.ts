import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { EMPTY, catchError, throwError } from 'rxjs';

import { ApiError } from '../../../shared/models';
import { AuthService } from '../services/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !req.url.includes('/users/login')) {
        authService.logout();
        return EMPTY;
      }

      if (error.status === 403) {
        router.navigate(['/auth/login']);
        return EMPTY;
      }

      return throwError(() => parseApiError(error));
    }),
  );
};

function parseApiError(error: HttpErrorResponse): ApiError {
  if (error.error && typeof error.error === 'object' && 'title' in error.error) {
    return {
      type: error.error.type ?? '',
      title: error.error.title ?? '',
      detail: error.error.detail ?? error.message,
      status: error.error.status ?? error.status,
      errors: error.error.extensions?.errors,
    };
  }

  return {
    type: '',
    title: 'Error',
    detail: error.message || 'An unexpected error occurred',
    status: error.status,
  };
}
