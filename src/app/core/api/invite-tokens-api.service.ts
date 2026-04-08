import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiClientService } from './api-client.service';

@Injectable({ providedIn: 'root' })
export class InviteTokensApiService {
  private readonly api = inject(ApiClientService);

  create(organizationId: string): Observable<string> {
    return this.api.post<string>(`/api/invite-tokens/?organizationId=${organizationId}`, {});
  }

  validate(tokenId: string): Observable<boolean> {
    return this.api.get<boolean>(`/api/invite-tokens/${tokenId}`);
  }
}
