import { prisma } from '../../config/database';
import { Task as SharedTask } from '../../types/shared';
import { Task, Prisma } from '@prisma/client';
import { CreateTaskInput, UpdateTaskInput } from './task.validator';

type TaskWithRelations = Task & {
  assignee: { id: string; name: string; email: string; createdAt: Date; updatedAt: Date } | null;
  createdBy: { id: string; name: string; email: string; createdAt: Date; updatedAt: Date };
};

const includeRelations = {
  assignee: {
    select: { id: true, name: true, email: true, createdAt: true, updatedAt: true },
  },
  createdBy: {
    select: { id: true, name: true, email: true, createdAt: true, updatedAt: true },
  },
} satisfies Prisma.TaskInclude;

class TaskRepository {
  toShared(task: TaskWithRelations): SharedTask {
    const formatUser = (user: TaskWithRelations['assignee']) => {
      if (!user) return null;
      const { ...safeUser } = user;
      return {
        ...safeUser,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
      };
    };

    return {
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      assigneeId: task.assigneeId,
      createdById: task.createdById,
      dueDate: task.dueDate ? task.dueDate.toISOString() : null,
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString(),
      assignee: formatUser(task.assignee),
      createdBy: formatUser(task.createdBy)!,
    };
  }

  async findAll(): Promise<SharedTask[]> {
    const tasks = await prisma.task.findMany({
      include: includeRelations,
      orderBy: { createdAt: 'desc' },
    });
    return tasks.map((t) => this.toShared(t as TaskWithRelations));
  }

  async findById(id: string): Promise<SharedTask | null> {
    const task = await prisma.task.findUnique({
      where: { id },
      include: includeRelations,
    });
    return task ? this.toShared(task as TaskWithRelations) : null;
  }

  async create(data: CreateTaskInput & { createdById: string }): Promise<SharedTask> {
    const task = await prisma.task.create({
      data: {
        title: data.title,
        description: data.description,
        status: data.status ?? 'todo',
        priority: data.priority ?? 'medium',
        assigneeId: data.assigneeId,
        createdById: data.createdById,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      },
      include: includeRelations,
    });
    return this.toShared(task as TaskWithRelations);
  }

  async update(id: string, data: UpdateTaskInput): Promise<SharedTask | null> {
    const updateData: Prisma.TaskUpdateInput = {};
    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.priority !== undefined) updateData.priority = data.priority;
    if ('assigneeId' in data) {
      updateData.assignee = data.assigneeId
        ? { connect: { id: data.assigneeId } }
        : { disconnect: true };
    }
    if ('dueDate' in data) {
      updateData.dueDate = data.dueDate ? new Date(data.dueDate) : null;
    }

    const task = await prisma.task.update({
      where: { id },
      data: updateData,
      include: includeRelations,
    });
    return this.toShared(task as TaskWithRelations);
  }

  async delete(id: string): Promise<SharedTask | null> {
    const task = await prisma.task.delete({
      where: { id },
      include: includeRelations,
    });
    return this.toShared(task as TaskWithRelations);
  }
}

export const taskRepository = new TaskRepository();
