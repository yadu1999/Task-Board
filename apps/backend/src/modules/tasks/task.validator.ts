import { z } from 'zod';

const TaskStatusEnum = z.enum(['todo', 'in_progress', 'done']);
const TaskPriorityEnum = z.enum(['low', 'medium', 'high']);

export const createTaskSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(255, 'Title must be under 255 characters')
    .trim(),
  description: z.string().max(5000, 'Description too long').optional(),
  status: TaskStatusEnum.default('todo'),
  priority: TaskPriorityEnum.default('medium'),
  assigneeId: z.string().uuid('Invalid assignee ID').optional(),
  dueDate: z.string().datetime({ offset: true }).optional(),
});

export const updateTaskSchema = z
  .object({
    title: z.string().min(1).max(255).trim().optional(),
    description: z.string().max(5000).optional().nullable(),
    status: TaskStatusEnum.optional(),
    priority: TaskPriorityEnum.optional(),
    assigneeId: z.string().uuid('Invalid assignee ID').optional().nullable(),
    dueDate: z.string().datetime({ offset: true }).optional().nullable(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
