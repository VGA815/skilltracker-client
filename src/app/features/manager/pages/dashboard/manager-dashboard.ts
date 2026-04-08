import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { OrganizationMemberResponse, OrganizationRole, DevelopmentPlanResponse } from '../../../../shared/models';
import { OrganizationsApiService } from '../../../../core/api/organizations-api.service';
import { DevelopmentPlansApiService } from '../../../../core/api/development-plans-api.service';
import { InviteTokensApiService } from '../../../../core/api/invite-tokens-api.service';
import { AuthService } from '../../../../core/auth/services/auth.service';

function normalizePlanStatus(status: unknown): string {
  if (typeof status === 'string') return status;
  const map: Record<number, string> = { 0: 'Draft', 1: 'Active', 2: 'Archived' };
  return map[status as number] ?? 'Draft';
}

interface GeneratedInvite {
  tokenId: string;
  link: string;
}

@Component({
  selector: 'app-manager-dashboard',
  imports: [RouterLink],
  templateUrl: './manager-dashboard.html',
  styleUrl: './manager-dashboard.scss',
})
export class ManagerDashboard implements OnInit {
  private readonly orgApi = inject(OrganizationsApiService);
  private readonly plansApi = inject(DevelopmentPlansApiService);
  private readonly inviteTokensApi = inject(InviteTokensApiService);
  private readonly authService = inject(AuthService);

  readonly managerName = computed(() => this.authService.currentUser()?.username ?? '');

  private readonly _members = signal<OrganizationMemberResponse[]>([]);
  private readonly _plans = signal<DevelopmentPlanResponse[]>([]);
  readonly isLoading = signal(true);

  readonly isGenerating = signal(false);
  readonly invites = signal<GeneratedInvite[]>([]);
  readonly copiedId = signal<string | null>(null);

  readonly employees = computed(() =>
    this._members().filter(m => m.role === OrganizationRole.Employee)
  );

  readonly metrics = computed(() => {
    const plans = this._plans();
    return [
      { label: 'TOTAL EMPLOYEES', value: this.employees().length,                                                      colorClass: 'blue' },
      { label: 'TOTAL PLANS',     value: plans.length,                                                                 colorClass: 'green' },
      { label: 'ACTIVE PLANS',    value: plans.filter(p => normalizePlanStatus(p.status) === 'Active').length,         colorClass: 'yellow' },
      { label: 'OVERDUE',         value: plans.filter(p => normalizePlanStatus(p.status) === 'Archived').length,       colorClass: 'red' },
    ];
  });

  readonly recentEmployees = computed(() =>
    this.employees().slice(0, 5).map(m => ({
      id: m.userId,
      name: `${m.firstName}${m.lastName ? ' ' + m.lastName : ''}`,
      email: m.email,
      initials: (m.firstName[0] ?? '') + (m.lastName?.[0] ?? ''),
    }))
  );

  ngOnInit(): void {
    const orgId = this.authService.currentUser()?.organizationId;
    if (!orgId) { this.isLoading.set(false); return; }

    forkJoin({
      members: this.orgApi.getMembers(orgId),
      plans: this.plansApi.getByManager(orgId),
    }).subscribe({
      next: ({ members, plans }) => {
        this._members.set(members);
        this._plans.set(plans);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  generateInvite(): void {
    if (this.isGenerating()) return;
    this.isGenerating.set(true);
    const orgId = this.authService.currentUser()?.organizationId ?? '';
    this.inviteTokensApi.create(orgId).subscribe({
      next: tokenId => {
        const link = `${window.location.origin}/auth/accept-invite?token=${tokenId}`;
        this.invites.update(list => [{ tokenId, link }, ...list]);
        this.isGenerating.set(false);
      },
      error: () => this.isGenerating.set(false),
    });
  }

  copyLink(invite: GeneratedInvite): void {
    navigator.clipboard.writeText(invite.link).then(() => {
      this.copiedId.set(invite.tokenId);
      setTimeout(() => this.copiedId.set(null), 2000);
    });
  }
}
