import { HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { NotificationResponse } from '../../shared/models';
import { ApiClientService } from './api-client.service';

@Injectable({ providedIn: 'root' })
export class NotificationsApiService {
  private readonly api = inject(ApiClientService);

  getForUser(page: number, pageSize: number): Observable<NotificationResponse[]> {
    return this.api.get<NotificationResponse[]>('/notifications/user', {
      params: new HttpParams()
        .set('page', page)
        .set('pageSize', pageSize),
    });
  }

  getById(notificationId: string): Observable<NotificationResponse> {
    return this.api.get<NotificationResponse>(`/notifications/${notificationId}`);
  }

  markAsRead(notificationId: string): Observable<void> {
    return this.api.put<void>(`/notifications/${notificationId}`, {});
  }
}
