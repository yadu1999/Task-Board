import { Request, Response, NextFunction } from 'express';
import { taskService } from './task.service';
import { createTaskSchema, updateTaskSchema } from './task.validator';
import { sendSuccess } from '../../utils/apiResponse';

class TaskController {
  async getTasks(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const tasks = await taskService.getAllTasks();
      sendSuccess(res, { tasks }, 'Tasks retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async getTaskById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const task = await taskService.getTaskById(req.params.id);
      sendSuccess(res, { task }, 'Task retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async createTask(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const input = createTaskSchema.parse(req.body);
      const userId = req.user!.userId;
      const task = await taskService.createTask(input, userId);
      sendSuccess(res, { task }, 'Task created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async updateTask(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const input = updateTaskSchema.parse(req.body);
      const userId = req.user!.userId;
      const task = await taskService.updateTask(req.params.id, input, userId);
      sendSuccess(res, { task }, 'Task updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteTask(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const task = await taskService.deleteTask(req.params.id, userId);
      sendSuccess(res, { task }, 'Task deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

export const taskController = new TaskController();
