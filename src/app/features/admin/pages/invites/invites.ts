import { Component, inject, signal } from '@angular/core';

import { InviteTokensApiService } from '../../../../core/api/invite-tokens-api.service';
import { AuthService } from '../../../../core/auth/services/auth.service';

interface GeneratedInvite {
  id: string;
  tokenId: string;
  link: string;
  createdAt: string;
}

@Component({
  selector: 'app-invites',
  imports: [],
  templateUrl: './invites.html',
  styleUrl: './invites.scss',
})
export class Invites {
  private readonly inviteTokensApi = inject(InviteTokensApiService);
  private readonly authService = inject(AuthService);

  isGenerating = signal(false);
  invites = signal<GeneratedInvite[]>([]);
  error = signal<string | null>(null);

  generate(): void {
    if (this.isGenerating()) return;
    this.isGenerating.set(true);
    this.error.set(null);

    const orgId = this.authService.currentUser()?.organizationId ?? '';
    this.inviteTokensApi.create(orgId).subscribe({
      next: tokenId => {
        const link = `${window.location.origin}/auth/accept-invite?token=${tokenId}`;
        this.invites.update(list => [{
          id: tokenId,
          tokenId,
          link,
          createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        }, ...list]);
        this.isGenerating.set(false);
      },
      error: () => {
        this.error.set('Failed to generate invite token. Please try again.');
        this.isGenerating.set(false);
      },
    });
  }

  copyLink(link: string): void {
    navigator.clipboard.writeText(link);
  }
}
