import { Component, computed, inject, input } from '@angular/core';

import { AuthService } from '../../../core/auth/services/auth.service';

@Component({
  selector: 'app-topbar',
  imports: [],
  templateUrl: './topbar.html',
  styleUrl: './topbar.scss',
})
export class Topbar {
  private readonly authService = inject(AuthService);

  title = input<string>('');

  readonly username = computed(() => this.authService.currentUser()?.username ?? '');

  readonly initials = computed(() => {
    const name = this.username();
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  });
}
