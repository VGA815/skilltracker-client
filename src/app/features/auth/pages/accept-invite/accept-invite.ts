import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { ApiError, RegisterRequest } from '../../../../shared/models';
import { InviteTokensApiService } from '../../../../core/api/invite-tokens-api.service';
import { OrganizationsApiService } from '../../../../core/api/organizations-api.service';
import { AuthService } from '../../../../core/auth/services/auth.service';

@Component({
  selector: 'app-accept-invite',
  imports: [FormsModule, RouterLink],
  templateUrl: './accept-invite.html',
  styleUrl: './accept-invite.scss',
})
export class AcceptInvite implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly inviteTokensApi = inject(InviteTokensApiService);
  private readonly orgApi = inject(OrganizationsApiService);
  private readonly authService = inject(AuthService);

  firstName = '';
  lastName = '';
  email = '';
  password = '';
  inviteToken = '';

  isLoading = signal(false);
  error = signal<string | null>(null);

  ngOnInit(): void {
    this.inviteToken = this.route.snapshot.queryParamMap.get('token') ?? '';
  }

  async onSubmit(): Promise<void> {
    if (!this.inviteToken) {
      this.error.set('Invalid invite link — token is missing.');
      return;
    }

    this.isLoading.set(true);
    this.error.set(null);

    try {
      const isValid = await firstValueFrom(this.inviteTokensApi.validate(this.inviteToken));
      if (!isValid) {
        this.error.set('Invite link is invalid or has already been used.');
        return;
      }

      const request: RegisterRequest = {
        email: this.email,
        username: this.email,
        password: this.password,
        first_name: this.firstName,
        last_name: this.lastName,
      };

      await this.authService.register(request);
      // Login first to get a JWT, then join the org (requires auth)
      await this.authService.login(this.email, this.password);
      await firstValueFrom(this.orgApi.join(this.inviteToken));
      // Re-fetch /users/me now that the user has org membership
      await this.authService.refreshMe();

      this.router.navigate(['/employee/dashboard']);
    } catch (err: unknown) {
      const apiError = err as ApiError;
      this.error.set(apiError?.detail ?? 'Failed to accept invite. Please try again.');
    } finally {
      this.isLoading.set(false);
    }
  }
}
