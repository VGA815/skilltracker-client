import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { OrganizationMemberResponse, OrganizationRole } from '../../../../shared/models';
import { OrganizationsApiService } from '../../../../core/api/organizations-api.service';
import { AuthService } from '../../../../core/auth/services/auth.service';

@Component({
  selector: 'app-users-management',
  imports: [RouterLink],
  templateUrl: './users-management.html',
  styleUrl: './users-management.scss',
})
export class UsersManagement implements OnInit {
  private readonly orgApi = inject(OrganizationsApiService);
  private readonly authService = inject(AuthService);

  members = signal<OrganizationMemberResponse[]>([]);
  isLoading = signal(true);

  ngOnInit(): void {
    const orgId = this.authService.currentUser()?.organizationId;
    if (!orgId) { this.isLoading.set(false); return; }

    this.orgApi.getMembers(orgId).subscribe({
      next: m => { this.members.set(m); this.isLoading.set(false); },
      error: () => this.isLoading.set(false),
    });
  }

  displayName(m: OrganizationMemberResponse): string {
    return `${m.firstName}${m.lastName ? ' ' + m.lastName : ''}`;
  }

  initials(m: OrganizationMemberResponse): string {
    return (m.firstName[0] ?? '') + (m.lastName?.[0] ?? '');
  }

  roleLabel(role: OrganizationRole): string {
    return role === OrganizationRole.Manager ? 'Manager' : 'Employee';
  }

  joinedDate(m: OrganizationMemberResponse): string {
    return new Date(m.assignedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
}
