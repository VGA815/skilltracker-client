import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { OrganizationMemberResponse, OrganizationRole } from '../../../../shared/models';
import { OrganizationsApiService } from '../../../../core/api/organizations-api.service';
import { AuthService } from '../../../../core/auth/services/auth.service';

@Component({
  selector: 'app-employees-list',
  imports: [RouterLink, FormsModule],
  templateUrl: './employees-list.html',
  styleUrl: './employees-list.scss',
})
export class EmployeesList implements OnInit {
  private readonly orgApi = inject(OrganizationsApiService);
  private readonly authService = inject(AuthService);

  searchQuery = signal('');
  isLoading = signal(true);

  private readonly _allMembers = signal<OrganizationMemberResponse[]>([]);

  readonly employees = computed(() => {
    const q = this.searchQuery().toLowerCase();
    const members = this._allMembers().filter(m => m.role === OrganizationRole.Employee);
    if (!q) return members;
    return members.filter(m =>
      m.firstName.toLowerCase().includes(q) ||
      (m.lastName ?? '').toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q)
    );
  });

  displayName(m: OrganizationMemberResponse): string {
    return `${m.firstName}${m.lastName ? ' ' + m.lastName : ''}`;
  }

  initials(m: OrganizationMemberResponse): string {
    return (m.firstName[0] ?? '') + (m.lastName?.[0] ?? '');
  }

  ngOnInit(): void {
    const orgId = this.authService.currentUser()?.organizationId;
    if (!orgId) { this.isLoading.set(false); return; }

    this.orgApi.getMembers(orgId).subscribe({
      next: members => {
        this._allMembers.set(members);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }
}
