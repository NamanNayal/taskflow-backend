import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { swaggerDocument } from './swagger.js';

// Import all routers
import authRouter from './routes/auth.routes.js'; // Adjust paths if needed
import projectRouter from './routes/project.routes.js';
import taskRouter from './routes/task.routes.js';
import jobRouter from './routes/job.routes.js';
import errorMiddleware from './middleware/errorMiddleware.js';

const app = express();

app.use(express.json());

// Mount API Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Mount all application routes
app.use('/auth', authRouter);
app.use('/projects', projectRouter);
app.use('/tasks', taskRouter);
app.use('/jobs', jobRouter);

// Global Error Handler (must be the last middleware)
app.use(errorMiddleware);

// Export for Supertest testing
export default app;

// Only start the server if we aren't running tests
if (process.env.NODE_ENV !== 'test') {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`🚀 API Container is running on port ${PORT}`);
    console.log(`📚 Swagger documentation available at http://localhost:${PORT}/api-docs`);
  });
}