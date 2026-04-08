import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { forkJoin, firstValueFrom, of, switchMap, map } from 'rxjs';

import { DevelopmentPlanResponse, GoalResponse, DevelopmentTaskResponse } from '../../../../shared/models';
import { DevelopmentPlansApiService } from '../../../../core/api/development-plans-api.service';
import { GoalsApiService } from '../../../../core/api/goals-api.service';
import { TasksApiService } from '../../../../core/api/tasks-api.service';
import { AuthService } from '../../../../core/auth/services/auth.service';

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

interface GoalWithTasks extends GoalResponse {
  tasks: DevelopmentTaskResponse[];
}

interface PlanViewModel {
  id: string;
  name: string;
  description: string;
  employeeId: string;
  status: string;
  dueDate: string;
  startDateRaw: string;
  endDateRaw: string;
  goals: GoalWithTasks[];
}

@Component({
  selector: 'app-employee-detail',
  imports: [RouterLink, FormsModule],
  templateUrl: './employee-detail.html',
  styleUrl: './employee-detail.scss',
})
export class EmployeeDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly plansApi = inject(DevelopmentPlansApiService);
  private readonly goalsApi = inject(GoalsApiService);
  private readonly tasksApi = inject(TasksApiService);
  private readonly authService = inject(AuthService);

  private employeeId = '';

  // Multiple plans support
  plans = signal<PlanViewModel[]>([]);
  activePlanId = signal<string | null>(null);
  readonly plan = computed(() =>
    this.plans().find(p => p.id === this.activePlanId()) ?? this.plans()[0] ?? null
  );

  isLoading = signal(true);
  isSaving = signal(false);
  saveError = signal<string | null>(null);

  // ── Create plan form ────────────────────────────────────────────────────────
  showCreatePlanForm = signal(false);
  createPlanTitle = '';
  createPlanDescription = '';
  createPlanStartDate = '';
  createPlanEndDate = '';

  // ── Edit plan form ──────────────────────────────────────────────────────────
  editingPlan = signal(false);
  editPlanTitle = '';
  editPlanDescription = '';
  editPlanStartDate = '';
  editPlanEndDate = '';

  // ── Add goal form ───────────────────────────────────────────────────────────
  showAddGoalForm = signal(false);
  addGoalTitle = '';
  addGoalSkillArea = '';
  addGoalDescription = '';

  // ── Edit goal form ──────────────────────────────────────────────────────────
  editingGoalId = signal<string | null>(null);
  editGoalTitle = '';
  editGoalDescription = '';
  editGoalSkillArea = '';

  // ── Add task form ───────────────────────────────────────────────────────────
  addingTaskForGoalId = signal<string | null>(null);
  addTaskTitle = '';
  addTaskDescription = '';
  addTaskDueDate = '';

  // ── Edit task form ──────────────────────────────────────────────────────────
  editingTaskId = signal<string | null>(null);
  editingTaskGoalId = signal<string | null>(null);
  editTaskTitle = '';
  editTaskDescription = '';
  editTaskDueDate = '';

  ngOnInit(): void {
    this.employeeId = this.route.snapshot.paramMap.get('id')!;
    this.loadPlans();
  }

  private loadPlans(): void {
    const orgId = this.authService.currentUser()?.organizationId;
    if (!orgId) { this.isLoading.set(false); return; }

    this.plansApi.getByManager(orgId).pipe(
      switchMap(allPlans => {
        const employeePlans = allPlans.filter(p => p.employeeId === this.employeeId);
        if (employeePlans.length === 0) return of([] as PlanViewModel[]);

        return forkJoin(
          employeePlans.map(plan =>
            forkJoin({
              goals: this.goalsApi.getByPlan(plan.id),
            }).pipe(
              switchMap(({ goals }) => {
                const tasks$ = goals.length
                  ? forkJoin(goals.map(g =>
                      this.tasksApi.getByGoal(plan.id, g.id).pipe(
                        map(tasks => ({ ...g, tasks: tasks.map(t => ({ ...t, status: normalizeTaskStatus(t.status) as DevelopmentTaskResponse['status'] })) } as GoalWithTasks))
                      )
                    ))
                  : of([] as GoalWithTasks[]);
                return tasks$;
              }),
              map(goals => ({
                id: plan.id,
                name: plan.title,
                description: plan.description ?? '',
                employeeId: plan.employeeId,
                status: normalizePlanStatus(plan.status),
                dueDate: plan.endDate
                  ? new Date(plan.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                  : '—',
                startDateRaw: plan.startDate ?? '',
                endDateRaw: plan.endDate ?? '',
                goals,
              } as PlanViewModel))
            )
          )
        );
      })
    ).subscribe({
      next: plans => {
        this.plans.set(plans);
        // Keep selected plan if it still exists, else select first
        const currentId = this.activePlanId();
        if (!currentId || !plans.find(p => p.id === currentId)) {
          this.activePlanId.set(plans[0]?.id ?? null);
        }
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  selectPlan(planId: string): void {
    this.activePlanId.set(planId);
    this.closeAllForms();
  }

  private closeAllForms(): void {
    this.showCreatePlanForm.set(false);
    this.editingPlan.set(false);
    this.showAddGoalForm.set(false);
    this.editingGoalId.set(null);
    this.addingTaskForGoalId.set(null);
    this.editingTaskId.set(null);
    this.saveError.set(null);
  }

  // ── Activate plan ───────────────────────────────────────────────────────────

  async activatePlan(): Promise<void> {
    const planId = this.plan()?.id;
    if (!planId || this.isSaving()) return;
    this.isSaving.set(true);
    this.saveError.set(null);
    try {
      await firstValueFrom(this.plansApi.activate(planId));
      this.isLoading.set(true);
      this.loadPlans();
    } catch {
      this.saveError.set('Failed to activate plan.');
    } finally {
      this.isSaving.set(false);
    }
  }

  // ── Create plan ─────────────────────────────────────────────────────────────

  async createPlan(): Promise<void> {
    if (this.isSaving() || !this.createPlanTitle.trim()) return;
    const orgId = this.authService.currentUser()?.organizationId;
    if (!orgId) return;
    this.isSaving.set(true);
    this.saveError.set(null);
    try {
      await firstValueFrom(this.plansApi.create({
        employee_id: this.employeeId,
        organization_id: orgId,
        title: this.createPlanTitle.trim(),
        description: this.createPlanDescription.trim(),
        start_date: this.toUtcIso(this.createPlanStartDate),
        end_date: this.toUtcIso(this.createPlanEndDate),
      }));
      this.showCreatePlanForm.set(false);
      this.createPlanTitle = '';
      this.createPlanDescription = '';
      this.createPlanStartDate = '';
      this.createPlanEndDate = '';
      this.isLoading.set(true);
      this.loadPlans();
    } catch {
      this.saveError.set('Failed to create plan.');
    } finally {
      this.isSaving.set(false);
    }
  }

  // ── Edit plan ───────────────────────────────────────────────────────────────

  startEditPlan(): void {
    const p = this.plan();
    if (!p) return;
    this.editPlanTitle = p.name;
    this.editPlanDescription = p.description;
    this.editPlanStartDate = p.startDateRaw ? p.startDateRaw.split('T')[0] : '';
    this.editPlanEndDate = p.endDateRaw ? p.endDateRaw.split('T')[0] : '';
    this.editingPlan.set(true);
    this.saveError.set(null);
  }

  cancelEditPlan(): void { this.editingPlan.set(false); this.saveError.set(null); }

  async savePlan(): Promise<void> {
    const p = this.plan();
    if (this.isSaving() || !p || !this.editPlanTitle.trim()) return;
    this.isSaving.set(true);
    this.saveError.set(null);
    try {
      await firstValueFrom(this.plansApi.update({
        plan_id: p.id,
        title: this.editPlanTitle.trim(),
        description: this.editPlanDescription.trim(),
        start_date: this.toUtcIso(this.editPlanStartDate),
        end_date: this.toUtcIso(this.editPlanEndDate),
      }));
      this.editingPlan.set(false);
      this.isLoading.set(true);
      this.loadPlans();
    } catch {
      this.saveError.set('Failed to update plan.');
    } finally {
      this.isSaving.set(false);
    }
  }

  // ── Add goal ────────────────────────────────────────────────────────────────

  async addGoal(): Promise<void> {
    const planId = this.plan()?.id;
    if (this.isSaving() || !planId || !this.addGoalTitle.trim()) return;
    this.isSaving.set(true);
    this.saveError.set(null);
    try {
      await firstValueFrom(this.goalsApi.create({
        plan_id: planId,
        title: this.addGoalTitle.trim(),
        description: this.addGoalDescription.trim(),
        skill_area: this.addGoalSkillArea.trim(),
      }));
      this.showAddGoalForm.set(false);
      this.addGoalTitle = '';
      this.addGoalSkillArea = '';
      this.addGoalDescription = '';
      this.isLoading.set(true);
      this.loadPlans();
    } catch {
      this.saveError.set('Failed to add goal.');
    } finally {
      this.isSaving.set(false);
    }
  }

  cancelAddGoal(): void { this.showAddGoalForm.set(false); this.saveError.set(null); }

  // ── Edit goal ───────────────────────────────────────────────────────────────

  startEditGoal(goal: GoalWithTasks): void {
    this.editGoalTitle = goal.title;
    this.editGoalDescription = goal.description ?? '';
    this.editGoalSkillArea = goal.skillArea ?? '';
    this.editingGoalId.set(goal.id);
    this.addingTaskForGoalId.set(null);
    this.editingTaskId.set(null);
    this.saveError.set(null);
  }

  cancelEditGoal(): void { this.editingGoalId.set(null); this.saveError.set(null); }

  async saveGoal(): Promise<void> {
    const planId = this.plan()?.id;
    const goalId = this.editingGoalId();
    if (this.isSaving() || !planId || !goalId || !this.editGoalTitle.trim()) return;
    this.isSaving.set(true);
    this.saveError.set(null);
    try {
      await firstValueFrom(this.goalsApi.update({
        plan_id: planId,
        goal_id: goalId,
        title: this.editGoalTitle.trim(),
        description: this.editGoalDescription.trim(),
        skill_area: this.editGoalSkillArea.trim(),
      }));
      this.editingGoalId.set(null);
      this.isLoading.set(true);
      this.loadPlans();
    } catch {
      this.saveError.set('Failed to update goal.');
    } finally {
      this.isSaving.set(false);
    }
  }

  // ── Add task ────────────────────────────────────────────────────────────────

  openAddTask(goalId: string): void {
    this.addingTaskForGoalId.set(goalId);
    this.editingTaskId.set(null);
    this.addTaskTitle = '';
    this.addTaskDescription = '';
    this.addTaskDueDate = '';
    this.saveError.set(null);
  }

  cancelAddTask(): void { this.addingTaskForGoalId.set(null); }

  async addTask(goalId: string): Promise<void> {
    const planId = this.plan()?.id;
    if (this.isSaving() || !planId || !this.addTaskTitle.trim()) return;
    this.isSaving.set(true);
    this.saveError.set(null);
    try {
      await firstValueFrom(this.tasksApi.create({
        plan_id: planId,
        goal_id: goalId,
        title: this.addTaskTitle.trim(),
        description: this.addTaskDescription.trim(),
        due_date: this.toUtcIso(this.addTaskDueDate),
      }));
      this.addingTaskForGoalId.set(null);
      this.addTaskTitle = '';
      this.addTaskDescription = '';
      this.addTaskDueDate = '';
      this.isLoading.set(true);
      this.loadPlans();
    } catch {
      this.saveError.set('Failed to add task.');
    } finally {
      this.isSaving.set(false);
    }
  }

  // ── Edit task ───────────────────────────────────────────────────────────────

  startEditTask(task: DevelopmentTaskResponse, goalId: string): void {
    this.editTaskTitle = task.title;
    this.editTaskDescription = task.description ?? '';
    this.editTaskDueDate = task.dueDate ? task.dueDate.split('T')[0] : '';
    this.editingTaskId.set(task.id);
    this.editingTaskGoalId.set(goalId);
    this.addingTaskForGoalId.set(null);
    this.editingGoalId.set(null);
    this.saveError.set(null);
  }

  cancelEditTask(): void { this.editingTaskId.set(null); this.editingTaskGoalId.set(null); this.saveError.set(null); }

  async saveTask(): Promise<void> {
    const planId = this.plan()?.id;
    const goalId = this.editingTaskGoalId();
    const taskId = this.editingTaskId();
    if (this.isSaving() || !planId || !goalId || !taskId || !this.editTaskTitle.trim()) return;
    this.isSaving.set(true);
    this.saveError.set(null);
    try {
      await firstValueFrom(this.tasksApi.update({
        plan_id: planId,
        goal_id: goalId,
        task_id: taskId,
        title: this.editTaskTitle.trim(),
        description: this.editTaskDescription.trim(),
        due_date: this.toUtcIso(this.editTaskDueDate),
      }));
      this.editingTaskId.set(null);
      this.editingTaskGoalId.set(null);
      this.isLoading.set(true);
      this.loadPlans();
    } catch {
      this.saveError.set('Failed to update task.');
    } finally {
      this.isSaving.set(false);
    }
  }

  // ── Utilities ───────────────────────────────────────────────────────────────

  private toUtcIso(dateStr: string): string {
    if (!dateStr) return '';
    return new Date(dateStr + 'T00:00:00Z').toISOString();
  }

  completedTasks(goal: GoalWithTasks): number {
    return goal.tasks.filter(t => t.status === 'Completed').length;
  }

  taskStatusClass(status: unknown): string {
    const s = normalizeTaskStatus(status);
    const map: Record<string, string> = {
      Completed: 'completed', InProgress: 'in-progress',
      NotStarted: 'not-started', Overdue: 'overdue',
    };
    return map[s] ?? 'not-started';
  }

  statusLabel(status: unknown): string {
    const s = normalizeTaskStatus(status);
    const map: Record<string, string> = {
      Completed: 'Completed', InProgress: 'In Progress',
      NotStarted: 'Pending', Overdue: 'Overdue',
    };
    return map[s] ?? s;
  }
}
