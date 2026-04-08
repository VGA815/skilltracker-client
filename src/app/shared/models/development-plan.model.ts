export interface DevelopmentPlanResponse {
  id: string;
  managerId: string;
  employeeId: string;
  organizationId: string;
  title: string;
  description: string | null;
  status: PlanStatus;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export type PlanStatus = 'Draft' | 'Active' | 'Archived';

export interface CreatePlanRequest {
  employee_id: string;
  organization_id: string;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
}

export interface UpdatePlanRequest {
  plan_id: string;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
}
