import { HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { OrganizationMemberResponse, OrganizationResponse, OrganizationRole } from '../../shared/models';
import { ApiClientService } from './api-client.service';

@Injectable({ providedIn: 'root' })
export class OrganizationsApiService {
  private readonly api = inject(ApiClientService);

  create(body: { name: string; description?: string }): Observable<string> {
    return this.api.post<string>('/api/organizations', body);
  }

  getById(organizationId: string): Observable<OrganizationResponse> {
    return this.api.get<OrganizationResponse>(`/api/organizations/${organizationId}`);
  }

  getMembers(organizationId: string): Observable<OrganizationMemberResponse[]> {
    return this.api.get<OrganizationMemberResponse[]>(`/api/organizations/${organizationId}/members`);
  }

  addMember(body: { organization_id: string; user_id: string; role: OrganizationRole }): Observable<void> {
    return this.api.post<void>('/api/organizations/members', body);
  }

  removeMember(organizationId: string, userId: string): Observable<void> {
    return this.api.delete<void>('/api/organizations/members', {
      params: new HttpParams()
        .set('organizationId', organizationId)
        .set('userId', userId),
    });
  }

  join(tokenId: string): Observable<string> {
    return this.api.post<string>(`/api/organizations/join?tokenId=${tokenId}`, null);
  }
}
