import { HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { LoginRequest, MeResponse, RegisterRequest, UserResponse } from '../../shared/models';
import { ApiClientService } from './api-client.service';

@Injectable({ providedIn: 'root' })
export class UsersApiService {
  private readonly api = inject(ApiClientService);

  login(request: LoginRequest): Observable<string> {
    return this.api.post<string>('/users/login', request);
  }

  register(request: RegisterRequest): Observable<string> {
    return this.api.post<string>('/users/register', request);
  }

  getById(userId: string): Observable<UserResponse> {
    return this.api.get<UserResponse>(`/users/${userId}`);
  }

  getByEmail(email: string): Observable<UserResponse> {
    return this.api.get<UserResponse>('/users', {
      params: new HttpParams().set('email', email),
    });
  }

  getMe(): Observable<MeResponse> {
    return this.api.get<MeResponse>('/users/me');
  }
}
