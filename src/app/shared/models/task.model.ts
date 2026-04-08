export interface DevelopmentTaskResponse {
  id: string;
  goalId: string;
  planId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  dueDate: string | null;
  completedAt: string | null;
  orderIndex: number;
  createdAt: string;
  updatedAt: string;
}

export type TaskStatus = 'NotStarted' | 'InProgress' | 'Completed' | 'Overdue';

export interface CreateTaskRequest {
  plan_id: string;
  goal_id: string;
  title: string;
  description: string;
  due_date: string;
}

export interface UpdateTaskRequest {
  plan_id: string;
  goal_id: string;
  task_id: string;
  title: string;
  description: string;
  due_date: string;
}
