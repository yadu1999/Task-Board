import { v4 as uuidv4 } from 'uuid';
import { taskRepository } from './task.repository';
import { redisService } from '../redis/redis.service';
import { kafkaProducer } from '../kafka/kafka.producer';
import { socketService } from '../socket/socket.service';
import { AppError } from '../../utils/AppError';
import { CACHE_KEYS, KAFKA_EVENTS } from '../kafka/kafka.types';
import { Task } from '../../types/shared';
import { CreateTaskInput, UpdateTaskInput } from './task.validator';
import { logger } from '../../utils/logger';

const TASKS_CACHE_TTL = 60;

class TaskService {
  async getAllTasks(): Promise<Task[]> {
    const cached = await redisService.get<Task[]>(CACHE_KEYS.TASKS_ALL);
    if (cached) {
      return cached;
    }

    const tasks = await taskRepository.findAll();
    await redisService.set(CACHE_KEYS.TASKS_ALL, tasks, TASKS_CACHE_TTL);
    return tasks;
  }

  async getTaskById(id: string): Promise<Task> {
    const task = await taskRepository.findById(id);
    if (!task) {
      throw AppError.notFound(`Task with id "${id}" not found.`);
    }
    return task;
  }

  async createTask(input: CreateTaskInput, userId: string): Promise<Task> {
    const task = await taskRepository.create({ ...input, createdById: userId });

    await this.invalidateCache();

    this.publishEvent({
      eventType: KAFKA_EVENTS.TASK_CREATED,
      taskId: task.id,
      userId,
      before: null,
      after: task,
    });

    socketService.broadcastTaskCreated(task);
    logger.info(`[TASK CREATED] taskId=${task.id} by userId=${userId}`);
    return task;
  }

  async updateTask(id: string, input: UpdateTaskInput, userId: string): Promise<Task> {
    const before = await taskRepository.findById(id);
    if (!before) {
      throw AppError.notFound(`Task with id "${id}" not found.`);
    }

    const after = await taskRepository.update(id, input);
    if (!after) {
      throw AppError.internal('Failed to update task.');
    }

    await this.invalidateCache();

    this.publishEvent({
      eventType: KAFKA_EVENTS.TASK_UPDATED,
      taskId: id,
      userId,
      before,
      after,
    });

    socketService.broadcastTaskUpdated(after);
    logger.info(`[TASK UPDATED] taskId=${id} by userId=${userId}`);
    return after;
  }

  async deleteTask(id: string, userId: string): Promise<Task> {
    const existing = await taskRepository.findById(id);
    if (!existing) {
      throw AppError.notFound(`Task with id "${id}" not found.`);
    }

    const deleted = await taskRepository.delete(id);
    if (!deleted) {
      throw AppError.internal('Failed to delete task.');
    }

    await this.invalidateCache();

    this.publishEvent({
      eventType: KAFKA_EVENTS.TASK_DELETED,
      taskId: id,
      userId,
      before: existing,
      after: null,
    });

    socketService.broadcastTaskDeleted(deleted);
    logger.info(`[TASK DELETED] taskId=${id} by userId=${userId}`);
    return deleted;
  }

  private async invalidateCache(): Promise<void> {
    await redisService.del(CACHE_KEYS.TASKS_ALL);
  }

  private publishEvent(params: {
    eventType: 'TASK_CREATED' | 'TASK_UPDATED' | 'TASK_DELETED';
    taskId: string;
    userId: string;
    before: Partial<Task> | null;
    after: Partial<Task> | null;
  }): void {
    const payload = {
      eventId: uuidv4(),
      taskId: params.taskId,
      eventType: params.eventType,
      userId: params.userId,
      timestamp: new Date().toISOString(),
      before: params.before,
      after: params.after,
    };

    kafkaProducer.publish(payload).catch((err: Error) => {
      logger.error('[KAFKA] Failed to publish event', { error: err.message, payload });
    });
  }
}

export const taskService = new TaskService();
