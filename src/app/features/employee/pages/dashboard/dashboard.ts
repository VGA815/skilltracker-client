import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { DevelopmentPlanResponse } from '../../../../shared/models';
import { DevelopmentPlansApiService } from '../../../../core/api/development-plans-api.service';
import { AuthService } from '../../../../core/auth/services/auth.service';

// Backend may serialize C# enum as integer (0=Draft, 1=Active, 2=Archived)
function normalizePlanStatus(status: unknown): string {
  if (typeof status === 'string') return status;
  const map: Record<number, string> = { 0: 'Draft', 1: 'Active', 2: 'Archived' };
  return map[status as number] ?? 'Draft';
}

@Component({
  selector: 'app-employee-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class EmployeeDashboard implements OnInit {
  private readonly plansApi = inject(DevelopmentPlansApiService);
  private readonly authService = inject(AuthService);

  readonly userName = computed(() => this.authService.currentUser()?.username ?? '');

  private readonly _plans = signal<DevelopmentPlanResponse[]>([]);
  readonly isLoading = signal(true);

  readonly plans = computed(() =>
    this._plans().map(p => ({
      id: p.id,
      name: p.title,
      status: normalizePlanStatus(p.status),
      dueDate: p.endDate ? new Date(p.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—',
    }))
  );

  readonly metrics = computed(() => {
    const plans = this._plans();
    return [
      { label: 'TOTAL PLANS',    value: plans.length,                                                                 colorClass: 'blue' },
      { label: 'ACTIVE PLANS',   value: plans.filter(p => normalizePlanStatus(p.status) === 'Active').length,         colorClass: 'green' },
      { label: 'DRAFT',          value: plans.filter(p => normalizePlanStatus(p.status) === 'Draft').length,          colorClass: 'yellow' },
      { label: 'OVERDUE',        value: 0,                                                                            colorClass: 'red' },
    ];
  });

  ngOnInit(): void {
    const orgId = this.authService.currentUser()?.organizationId;
    if (!orgId) {
      this.isLoading.set(false);
      return;
    }

    this.plansApi.getByOrganization(orgId).subscribe({
      next: plans => {
        console.log('[EmployeeDashboard] plans response:', plans);
        this._plans.set(plans);
        this.isLoading.set(false);
      },
      error: err => {
        console.error('[EmployeeDashboard] plans error:', err);
        this.isLoading.set(false);
      },
    });
  }
}
