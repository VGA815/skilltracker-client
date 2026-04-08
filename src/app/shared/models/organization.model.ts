export interface OrganizationResponse {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationMemberResponse {
  userId: string;
  username: string;
  firstName: string;
  lastName: string | null;
  position: string | null;
  email: string;
  role: OrganizationRole;
  assignedAt: string;
}

export enum OrganizationRole {
  Employee = 0,
  Manager = 1,
}
