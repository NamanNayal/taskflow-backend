import { Router } from 'express';
import * as taskController from '../controllers/task.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.post('/', taskController.createTask);
router.get('/', taskController.getTasks);
router.get('/:id', taskController.getTaskById);
router.put('/:id', taskController.updateTask);
router.delete('/:id', taskController.deleteTask);

// Assignments
router.post('/:id/assign', taskController.assignTask);
router.post('/:id/unassign', taskController.unassignTask); // Pass assignee_id in body

// Project Dashboard Requirement
router.get('/dashboard/:projectId', taskController.getProjectDashboard);

export default router;