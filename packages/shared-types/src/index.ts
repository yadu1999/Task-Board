// ─── Enums ───────────────────────────────────────────────────────────────────

export type TaskStatus = 'todo' | 'in_progress' | 'done';

export type TaskPriority = 'low' | 'medium' | 'high';

export type KafkaEventType = 'TASK_CREATED' | 'TASK_UPDATED' | 'TASK_DELETED';

// ─── User ─────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Task ─────────────────────────────────────────────────────────────────────

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string | null;
  createdById: string;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  assignee?: User | null;
  createdBy?: User;
}

// ─── API Response ─────────────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T | null;
  message: string;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
}

// ─── Task Payloads ────────────────────────────────────────────────────────────

export interface CreateTaskRequest {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string;
  dueDate?: string;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string | null;
  dueDate?: string | null;
}

// ─── Socket Events ────────────────────────────────────────────────────────────

export interface SocketTaskEvent {
  eventType: 'task.created' | 'task.updated' | 'task.deleted';
  task: Task;
}

// ─── Kafka ────────────────────────────────────────────────────────────────────

export interface KafkaTaskPayload {
  eventId: string;
  taskId: string;
  eventType: KafkaEventType;
  userId: string;
  timestamp: string;
  before: Partial<Task> | null;
  after: Partial<Task> | null;
}

// ─── Audit Log ────────────────────────────────────────────────────────────────

export interface AuditLog {
  eventId: string;
  taskId: string;
  eventType: KafkaEventType;
  performedBy: string;
  timestamp: string;
  before: Partial<Task> | null;
  after: Partial<Task> | null;
}

// ─── Notification ─────────────────────────────────────────────────────────────

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
