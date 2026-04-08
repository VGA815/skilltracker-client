import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';

import { OrganizationMemberResponse, DevelopmentPlanResponse, OrganizationRole } from '../../../../shared/models';
import { OrganizationsApiService } from '../../../../core/api/organizations-api.service';
import { DevelopmentPlansApiService } from '../../../../core/api/development-plans-api.service';
import { AuthService } from '../../../../core/auth/services/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  imports: [],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.scss',
})
export class AdminDashboard implements OnInit {
  private readonly orgApi = inject(OrganizationsApiService);
  private readonly plansApi = inject(DevelopmentPlansApiService);
  private readonly authService = inject(AuthService);

  isLoading = signal(true);
  private readonly _members = signal<OrganizationMemberResponse[]>([]);
  private readonly _plans = signal<DevelopmentPlanResponse[]>([]);
  hasOrg = signal(true);

  readonly metrics = computed(() => [
    { label: 'TOTAL USERS',  value: this._members().length,                                     colorClass: 'blue' },
    { label: 'MANAGERS',     value: this._members().filter(m => m.role === OrganizationRole.Manager).length, colorClass: 'purple' },
    { label: 'ACTIVE PLANS', value: this._plans().filter(p => p.status === 'Active').length,   colorClass: 'green' },
    { label: 'DRAFT PLANS',  value: this._plans().filter(p => p.status === 'Draft').length,    colorClass: 'yellow' },
  ]);

  ngOnInit(): void {
    const orgId = this.authService.currentUser()?.organizationId;
    if (!orgId) {
      this.hasOrg.set(false);
      this.isLoading.set(false);
      return;
    }

    forkJoin({
      members: this.orgApi.getMembers(orgId),
      plans: this.plansApi.getByOrganization(orgId),
    }).subscribe({
      next: ({ members, plans }) => {
        this._members.set(members);
        this._plans.set(plans);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }
}
