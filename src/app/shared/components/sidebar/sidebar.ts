import { Component, computed, inject } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map, startWith } from 'rxjs/operators';

import { AuthService } from '../../../core/auth/services/auth.service';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      map(e => (e as NavigationEnd).urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  readonly section = computed(() => {
    const url = this.url() ?? '';
    if (url.startsWith('/manager')) return 'manager';
    if (url.startsWith('/admin')) return 'admin';
    return 'employee';
  });

  readonly username = computed(() => this.authService.currentUser()?.username ?? '');
  readonly role = computed(() => this.authService.currentUser()?.role ?? '');

  readonly initials = computed(() => {
    const name = this.username();
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  });

  logout(): void {
    this.authService.logout();
  }
}
