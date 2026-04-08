import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { CurrentUser, LoginRequest, RegisterRequest, UserRole } from '../../../shared/models';
import { UsersApiService } from '../../api/users-api.service';
import { TokenStorageService } from './token-storage.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenStorage = inject(TokenStorageService);
  private readonly usersApi = inject(UsersApiService);
  private readonly router = inject(Router);

  private readonly _currentUser = signal<CurrentUser | null>(null);

  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = this.tokenStorage.isAuthenticated;

  async login(email: string, password: string): Promise<void> {
    const request: LoginRequest = { email, password };
    const jwt = await firstValueFrom(this.usersApi.login(request));
    this.tokenStorage.setToken(jwt);
    await this.refreshMe();
  }

  /** Call after any action that changes org membership (create org, join org). */
  async refreshMe(): Promise<void> {
    const claims = this.tokenStorage.claims();
    if (!claims) return;

    try {
      const me = await firstValueFrom(this.usersApi.getMe());
      const role: UserRole = me.role === 1 ? 'Manager' : 'Employee';
      this._currentUser.set({
        id: claims.sub,
        email: claims.email,
        username: me.username,
        isVerified: me.isVerified,
        role,
        organizationId: me.organizationId,
      });
    } catch {
      // 404 — user has no organization yet
      const current = this._currentUser();
      this._currentUser.set({
        id: claims.sub,
        email: claims.email,
        username: current?.username ?? claims.email,
        isVerified: false,
        role: null,
        organizationId: null,
      });
    }
  }

  /** Called at app startup to restore session from persisted token. */
  async tryRestoreSession(): Promise<void> {
    if (this.tokenStorage.isAuthenticated()) {
      await this.refreshMe();
    }
  }

  register(request: RegisterRequest): Promise<string> {
    return firstValueFrom(this.usersApi.register(request));
  }

  logout(): void {
    this.tokenStorage.clear();
    this._currentUser.set(null);
    this.router.navigate(['/auth/login']);
  }
}
