import { HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { EmailVerificationResponse } from '../../shared/models';
import { ApiClientService } from './api-client.service';

@Injectable({ providedIn: 'root' })
export class EmailVerificationApiService {
  private readonly api = inject(ApiClientService);

  resend(email: string): Observable<void> {
    return this.api.post<void>(`/email-verification/resend?email=${encodeURIComponent(email)}`, null);
  }

  verify(token: string): Observable<EmailVerificationResponse> {
    return this.api.get<EmailVerificationResponse>('/verify', {
      params: new HttpParams().set('token', token),
    });
  }
}
