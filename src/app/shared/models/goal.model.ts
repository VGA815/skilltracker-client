export interface GoalResponse {
  id: string;
  planId: string;
  title: string;
  description: string | null;
  skillArea: string | null;
  orderIndex: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGoalRequest {
  plan_id: string;
  title: string;
  description: string;
  skill_area: string;
}

export interface UpdateGoalRequest {
  plan_id: string;
  goal_id: string;
  title: string;
  description: string;
  skill_area: string;
}
