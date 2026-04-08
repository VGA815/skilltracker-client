import { Component, OnInit, inject, signal } from '@angular/core';

function normalizeTaskStatus(status: unknown): string {
  if (typeof status === 'string') return status;
  const map: Record<number, string> = { 0: 'NotStarted', 1: 'InProgress', 2: 'Completed', 3: 'Overdue' };
  return map[status as number] ?? 'NotStarted';
}
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';

import { DevelopmentTaskResponse } from '../../../../shared/models';
import { DevelopmentPlansApiService } from '../../../../core/api/development-plans-api.service';
import { TasksApiService } from '../../../../core/api/tasks-api.service';

interface TaskViewModel {
  id: string;
  name: string;
  status: DevelopmentTaskResponse['status'];
  description: string;
  dueDate: string;
  planId: string;
  planName: string;
  goalId: string;
}

@Component({
  selector: 'app-task-detail',
  imports: [RouterLink, FormsModule],
  templateUrl: './task-detail.html',
  styleUrl: './task-detail.scss',
})
export class TaskDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly plansApi = inject(DevelopmentPlansApiService);
  private readonly tasksApi = inject(TasksApiService);

  task = signal<TaskViewModel | null>(null);
  isLoading = signal(true);
  isActioning = signal(false);
  commentText = signal('');

  // Comments are local-only until a Comments API service is added
  comments = signal<{ id: string; author: string; initials: string; time: string; text: string }[]>([]);

  ngOnInit(): void {
    const taskId = this.route.snapshot.paramMap.get('id')!;
    const planId = this.route.snapshot.queryParamMap.get('planId')!;
    const goalId = this.route.snapshot.queryParamMap.get('goalId')!;

    forkJoin({
      plan: this.plansApi.getById(planId),
      tasks: this.tasksApi.getByGoal(planId, goalId),
    }).subscribe({
      next: ({ plan, tasks }) => {
        const t = tasks.find(t => t.id === taskId);
        if (t) {
          this.task.set({
            id: t.id,
            name: t.title,
            status: normalizeTaskStatus(t.status) as DevelopmentTaskResponse['status'],
            description: t.description ?? '',
            dueDate: t.dueDate
              ? new Date(t.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
              : '—',
            planId: plan.id,
            planName: plan.title,
            goalId,
          });
        }
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  start(): void {
    const t = this.task();
    if (!t || this.isActioning()) return;
    this.isActioning.set(true);
    this.tasksApi.start(t.planId, t.goalId, t.id).subscribe({
      next: () => {
        this.task.set({ ...t, status: 'InProgress' });
        this.isActioning.set(false);
      },
      error: () => this.isActioning.set(false),
    });
  }

  complete(): void {
    const t = this.task();
    if (!t || this.isActioning()) return;
    this.isActioning.set(true);
    this.tasksApi.complete(t.planId, t.goalId, t.id).subscribe({
      next: () => {
        this.task.set({ ...t, status: 'Completed' });
        this.isActioning.set(false);
      },
      error: () => this.isActioning.set(false),
    });
  }

  addComment(): void {
    if (!this.commentText().trim()) return;
    this.comments.update(c => [...c, {
      id: `c${Date.now()}`,
      author: 'You',
      initials: 'ME',
      time: 'Just now',
      text: this.commentText(),
    }]);
    this.commentText.set('');
  }

  statusLabel(status: unknown): string {
    const s = normalizeTaskStatus(status);
    const map: Record<string, string> = {
      NotStarted: 'Not Started',
      InProgress: 'In Progress',
      Completed: 'Completed',
      Overdue: 'Overdue',
    };
    return map[s] ?? s;
  }
}
