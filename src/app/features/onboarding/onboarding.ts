import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { ApiError } from '../../shared/models';
import { InviteTokensApiService } from '../../core/api/invite-tokens-api.service';
import { OrganizationsApiService } from '../../core/api/organizations-api.service';
import { AuthService } from '../../core/auth/services/auth.service';

@Component({
  selector: 'app-onboarding',
  imports: [FormsModule],
  templateUrl: './onboarding.html',
  styleUrl: './onboarding.scss',
})
export class Onboarding {
  private readonly orgApi = inject(OrganizationsApiService);
  private readonly inviteTokensApi = inject(InviteTokensApiService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  orgName = '';
  inviteToken = '';

  isCreating = signal(false);
  isJoining = signal(false);
  createError = signal<string | null>(null);
  joinError = signal<string | null>(null);

  async onCreate(): Promise<void> {
    if (!this.orgName.trim() || this.isCreating()) return;

    this.isCreating.set(true);
    this.createError.set(null);

    try {
      await firstValueFrom(this.orgApi.create({ name: this.orgName.trim() }));
      await this.authService.refreshMe();
      this.router.navigate(['/manager/dashboard']);
    } catch (err: unknown) {
      const apiError = err as ApiError;
      this.createError.set(apiError?.detail ?? 'Failed to create organization. Please try again.');
    } finally {
      this.isCreating.set(false);
    }
  }

  async onJoin(): Promise<void> {
    const token = this.inviteToken.trim();
    if (!token || this.isJoining()) return;

    this.isJoining.set(true);
    this.joinError.set(null);

    try {
      await firstValueFrom(this.orgApi.join(token));
      await this.authService.refreshMe();
      const role = this.authService.currentUser()?.role;
      this.router.navigate([role === 'Manager' ? '/manager/dashboard' : '/employee/dashboard']);
    } catch (err: unknown) {
      const apiError = err as ApiError;
      this.joinError.set(apiError?.detail ?? 'Invalid or expired invite token.');
    } finally {
      this.isJoining.set(false);
    }
  }
}
