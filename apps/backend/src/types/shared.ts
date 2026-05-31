
// Keeps Docker build self-contained without workspace symlinks

export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';
export type KafkaEventType = 'TASK_CREATED' | 'TASK_UPDATED' | 'TASK_DELETED';

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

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

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T | null;
  message: string;
}

export interface KafkaTaskPayload {
  eventId: string;
  taskId: string;
  eventType: KafkaEventType;
  userId: string;
  timestamp: string;
  before: Partial<Task> | null;
  after: Partial<Task> | null;
}

export interface AuditLog {
  eventId: string;
  taskId: string;
  eventType: KafkaEventType;
  performedBy: string;
  timestamp: string;
  before: Partial<Task> | null;
  after: Partial<Task> | null;
}

export interface SocketTaskEvent {
  eventType: 'task.created' | 'task.updated' | 'task.deleted';
  task: Task;
}
