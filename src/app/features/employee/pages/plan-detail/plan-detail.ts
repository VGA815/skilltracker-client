import { Component, OnInit, inject, signal } from '@angular/core';

function normalizePlanStatus(status: unknown): string {
  if (typeof status === 'string') return status;
  const map: Record<number, string> = { 0: 'Draft', 1: 'Active', 2: 'Archived' };
  return map[status as number] ?? 'Draft';
}

function normalizeTaskStatus(status: unknown): string {
  if (typeof status === 'string') return status;
  const map: Record<number, string> = { 0: 'NotStarted', 1: 'InProgress', 2: 'Completed', 3: 'Overdue' };
  return map[status as number] ?? 'NotStarted';
}
import { RouterLink } from '@angular/router';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, of, switchMap, map } from 'rxjs';

import { DevelopmentPlanResponse, GoalResponse, DevelopmentTaskResponse } from '../../../../shared/models';
import { DevelopmentPlansApiService } from '../../../../core/api/development-plans-api.service';
import { GoalsApiService } from '../../../../core/api/goals-api.service';
import { TasksApiService } from '../../../../core/api/tasks-api.service';

interface GoalWithTasks extends GoalResponse {
  tasks: DevelopmentTaskResponse[];
}

interface PlanViewModel {
  id: string;
  name: string;
  status: string;
  dueDate: string;
  goals: GoalWithTasks[];
}

@Component({
  selector: 'app-plan-detail',
  imports: [RouterLink],
  templateUrl: './plan-detail.html',
  styleUrl: './plan-detail.scss',
})
export class PlanDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly plansApi = inject(DevelopmentPlansApiService);
  private readonly goalsApi = inject(GoalsApiService);
  private readonly tasksApi = inject(TasksApiService);

  plan = signal<PlanViewModel | null>(null);
  isLoading = signal(true);

  ngOnInit(): void {
    const planId = this.route.snapshot.paramMap.get('id')!;

    forkJoin({
      plan: this.plansApi.getById(planId),
      goals: this.goalsApi.getByPlan(planId),
    }).pipe(
      switchMap(({ plan, goals }) => {
        const tasks$ = goals.length
          ? forkJoin(goals.map(g => this.tasksApi.getByGoal(planId, g.id).pipe(
              map(tasks => ({ ...g, tasks } as GoalWithTasks))
            )))
          : of([] as GoalWithTasks[]);

        return tasks$.pipe(map(goalsWithTasks => ({ plan, goalsWithTasks })));
      })
    ).subscribe({
      next: ({ plan, goalsWithTasks }) => {
        this.plan.set({
          id: plan.id,
          name: plan.title,
          status: normalizePlanStatus(plan.status),
          dueDate: this.formatDate(plan.endDate),
          goals: goalsWithTasks,
        });
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  completedTasks(goal: GoalWithTasks): number {
    return goal.tasks.filter(t => normalizeTaskStatus(t.status) === 'Completed').length;
  }

  taskStatusClass(status: unknown): string {
    const s = normalizeTaskStatus(status);
    const map: Record<string, string> = {
      Completed: 'completed',
      InProgress: 'in-progress',
      NotStarted: 'not-started',
      Overdue: 'overdue',
    };
    return map[s] ?? 'not-started';
  }

  formatDate(date: string | null): string {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  navigateToTask(taskId: string, goalId: string): void {
    this.router.navigate(['/employee/tasks', taskId], {
      queryParams: { planId: this.plan()?.id, goalId },
    });
  }
}
