import 'dotenv/config';
import express from 'express';
import { prisma } from '../src/config/db.js'; 
import authRoutes from '../src/routes/auth.routes.js';
import { authenticate } from '../src/middleware/auth.middleware.js';
import errorMiddleware from '../src/middleware/errorMiddleware.js'; 
import { assignTask, getTaskById } from '../src/controllers/task.controller.js';

export { prisma };

export const cleanDatabase = async () => {
  await prisma.refreshToken.deleteMany();
  await prisma.taskAssignment.deleteMany();
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();
  await prisma.orgMember.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organization.deleteMany();
};

export const createTestApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/auth', authRoutes);
  
  // Use the actual real controllers here!
  app.post('/tasks/:id/assign', authenticate, assignTask);
  app.get('/tasks/:id', authenticate, getTaskById);
  
  app.use(errorMiddleware);
  return app;
};