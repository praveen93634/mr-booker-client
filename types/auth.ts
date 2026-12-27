export type UserRole = "admin" | "employee";

export type Permission =
  | "monitoring:read"
  | "employees:read"
  | "employees:create"
  | "employees:edit"
  | "employees:delete"
  | "appointments:read"
  | "appointments:create"
  | "appointments:edit"
  | "appointments:delete";

export interface AuthUser {
  userId: number;
  email: string;
  name: string;
  role: UserRole;
  permissions: Permission[];
  employeeId: number | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthSessionResponse {
  tokenType: string;
  expiresIn: string;
  refreshExpiresAt: string;
  user: AuthUser;
}

export interface LogoutRequest {
  allDevices?: boolean;
}
