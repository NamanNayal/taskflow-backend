import { Router } from 'express';
import * as jobController from '../controllers/job.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/:id', authenticate, jobController.getJob);

export default router;