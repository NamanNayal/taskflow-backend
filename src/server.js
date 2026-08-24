import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { swaggerDocument } from './swagger.js';


import authRouter from './routes/auth.routes.js'; 
import projectRouter from './routes/project.routes.js';
import taskRouter from './routes/task.routes.js';
import jobRouter from './routes/job.routes.js';
import errorMiddleware from './middleware/errorMiddleware.js';

const app = express();

app.use(express.json());


app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use('/auth', authRouter);
app.use('/projects', projectRouter);
app.use('/tasks', taskRouter);
app.use('/jobs', jobRouter);

app.use(errorMiddleware);

export default app;

if (process.env.NODE_ENV !== 'test') {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(` API Container is running on port ${PORT}`);
    console.log(` Swagger documentation available at http://localhost:${PORT}/api-docs`);
  });
}