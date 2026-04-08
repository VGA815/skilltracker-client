export interface UserResponse {
  id: string;
  email: string;
  username: string;
}

export interface MeResponse {
  id: string;
  username: string;
  email: string;
  isVerified: boolean;
  organizationId: string | null;
  role: number | null; // OrganizationRole: 0=Employee, 1=Manager; null if Admin
}

export interface CurrentUser {
  id: string;
  email: string;
  username: string;
  isVerified: boolean;
  role: UserRole | null;
  organizationId: string | null;
}

export type UserRole = 'Manager' | 'Employee';
