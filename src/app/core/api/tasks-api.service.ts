import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { CreateTaskRequest, DevelopmentTaskResponse, UpdateTaskRequest } from '../../shared/models';
import { ApiClientService } from './api-client.service';

@Injectable({ providedIn: 'root' })
export class TasksApiService {
  private readonly api = inject(ApiClientService);

  create(request: CreateTaskRequest): Observable<string> {
    return this.api.postText('/api/plans/goals/tasks', request);
  }

  update(request: UpdateTaskRequest): Observable<void> {
    return this.api.put<void>('/api/plans/goals/tasks', request);
  }

  delete(planId: string, goalId: string, taskId: string): Observable<void> {
    return this.api.delete<void>(`/api/plans/${planId}/goals/${goalId}/tasks/${taskId}`);
  }

  getByGoal(planId: string, goalId: string): Observable<DevelopmentTaskResponse[]> {
    return this.api.get<DevelopmentTaskResponse[]>(`/api/plans/${planId}/goals/${goalId}/tasks`);
  }

  start(planId: string, goalId: string, taskId: string): Observable<void> {
    return this.api.post<void>(`/api/plans/${planId}/goals/${goalId}/tasks/${taskId}`, {});
  }

  complete(planId: string, goalId: string, taskId: string): Observable<void> {
    return this.api.post<void>(`/api/plans/${planId}/goals/${goalId}/tasks/${taskId}/complete`, {});
  }
}
