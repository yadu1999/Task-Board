import { KafkaTaskPayload } from '../../types/shared';

export { KafkaTaskPayload };

export const CACHE_KEYS = {
  TASKS_ALL: 'tasks:all',
  TASK_BY_ID: (id: string) => `task:${id}`,
} as const;

export const KAFKA_EVENTS = {
  TASK_CREATED: 'TASK_CREATED',
  TASK_UPDATED: 'TASK_UPDATED',
  TASK_DELETED: 'TASK_DELETED',
} as const;
