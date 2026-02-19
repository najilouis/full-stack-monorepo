// Auth
export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  user: Omit<User, 'password'>;
}

// Organization
export interface Organization {
  id: string;
  name: string;
  parentId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// Roles & Permissions
export enum RoleType {
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
  VIEWER = 'VIEWER',
}

export interface Role {
  id: string;
  name: RoleType;
  permissions: Permission[];
}

export enum PermissionAction {
  CREATE = 'CREATE',
  READ = 'READ',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  VIEW_AUDIT = 'VIEW_AUDIT',
}

export interface Permission {
  id: string;
  action: PermissionAction;
  resource: string;
  roleId: string;
}

// User
export interface User {
  id: string;
  email: string;
  name: string;
  password?: string;
  roleId: string;
  organizationId: string;
  role?: Role;
  organization?: Organization;
  createdAt: Date;
  updatedAt: Date;
}

// Task
export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
}

export enum TaskCategory {
  WORK = 'WORK',
  PERSONAL = 'PERSONAL'
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  category: TaskCategory;
  dueDate: Date | null;
  organizationId: string;
  createdBy: string;
  assignedTo: string | null;
  creator?: Pick<User, 'id' | 'name' | 'email'>;
  assignee?: Pick<User, 'id' | 'name' | 'email'> | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTaskDto {
  title: string;
  description: string;
  status: TaskStatus;
  category: TaskCategory;
  dueDate?: string;
  assignedTo?: string;
}

export interface UpdateTaskDto {
  title?: string;
  description?: string;
  status?: TaskStatus;
  category?: TaskCategory;
  dueDate?: string;
  assignedTo?: string;
}

// Audit
export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  resource: string;
  resourceId: string;
  details: string;
  user?: Pick<User, 'id' | 'name' | 'email'>;
  timestamp: Date;
}
