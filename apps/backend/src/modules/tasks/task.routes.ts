import { Router } from 'express';
import { taskController } from './task.controller';
import { authenticate } from '../../middleware/auth.middleware';

const router = Router();

// All task routes require authentication
router.use(authenticate);

router.get('/', (req, res, next) => taskController.getTasks(req, res, next));
router.get('/:id', (req, res, next) => taskController.getTaskById(req, res, next));
router.post('/', (req, res, next) => taskController.createTask(req, res, next));
router.patch('/:id', (req, res, next) => taskController.updateTask(req, res, next));
router.delete('/:id', (req, res, next) => taskController.deleteTask(req, res, next));

export default router;
