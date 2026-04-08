import { HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { CreateGoalRequest, GoalResponse, UpdateGoalRequest } from '../../shared/models';
import { ApiClientService } from './api-client.service';

@Injectable({ providedIn: 'root' })
export class GoalsApiService {
  private readonly api = inject(ApiClientService);

  create(request: CreateGoalRequest): Observable<string> {
    return this.api.postText('/api/plans/goals', request);
  }

  update(request: UpdateGoalRequest): Observable<void> {
    return this.api.put<void>('/api/plans/goals', request);
  }

  delete(planId: string, goalId: string): Observable<void> {
    return this.api.delete<void>('/api/plans/goals', {
      params: new HttpParams()
        .set('planId', planId)
        .set('goalId', goalId),
    });
  }

  getByPlan(planId: string): Observable<GoalResponse[]> {
    return this.api.get<GoalResponse[]>(`/api/plans/${planId}/goals`);
  }
}
