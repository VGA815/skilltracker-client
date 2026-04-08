import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { UpdatePreferenceRequest, UserPreferenceResponse } from '../../shared/models';
import { ApiClientService } from './api-client.service';

@Injectable({ providedIn: 'root' })
export class UserPreferencesApiService {
  private readonly api = inject(ApiClientService);

  get(preferenceId: string): Observable<UserPreferenceResponse> {
    return this.api.get<UserPreferenceResponse>(`/users/preferences/${preferenceId}`);
  }

  update(request: UpdatePreferenceRequest): Observable<void> {
    return this.api.put<void>('/users/preferences', request);
  }
}
