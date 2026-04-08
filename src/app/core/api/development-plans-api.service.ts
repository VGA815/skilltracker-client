import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { CreatePlanRequest, DevelopmentPlanResponse, UpdatePlanRequest } from '../../shared/models';
import { ApiClientService } from './api-client.service';

@Injectable({ providedIn: 'root' })
export class DevelopmentPlansApiService {
  private readonly api = inject(ApiClientService);

  create(request: CreatePlanRequest): Observable<string> {
    return this.api.postText('/api/plans', request);
  }

  update(request: UpdatePlanRequest): Observable<void> {
    return this.api.put<void>('/api/organizations/plans', request);
  }

  getByOrganization(organizationId: string): Observable<DevelopmentPlanResponse[]> {
    return this.api.get<DevelopmentPlanResponse[]>(`/api/organizations/${organizationId}/plans`);
  }

  getById(planId: string): Observable<DevelopmentPlanResponse> {
    return this.api.get<DevelopmentPlanResponse>(`/api/organizations/plans/${planId}`);
  }

  getByManager(organizationId: string): Observable<DevelopmentPlanResponse[]> {
    return this.api.get<DevelopmentPlanResponse[]>(`/api/organizations/${organizationId}/plans/manager`);
  }

  activate(planId: string): Observable<void> {
    return this.api.post<void>(`/api/plans/${planId}/activate`, {});
  }

  archive(planId: string): Observable<void> {
    return this.api.post<void>(`/api/plans/${planId}/archive`, {});
  }
}
