import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createTestApp, cleanDatabase, prisma } from '../setup.js';
import { testCapturedJobs } from '../../src/queue/email.queue.js';

const app = createTestApp();
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key';

describe('Task Integration Tests', () => {
  let orgA, orgB, userA, projectA, taskA, tokenA;

  beforeEach(async () => {
    await cleanDatabase();
    // Clear out any captured jobs before each test
    testCapturedJobs.length = 0;

    orgA = await prisma.organization.create({ data: { name: 'Org A' } });
    orgB = await prisma.organization.create({ data: { name: 'Org B' } });

    userA = await prisma.user.create({
      data: {
        email: 'usera@test.com',
        password: 'securepassword123',
        name: 'User A'
      }
    });

    await prisma.orgMember.create({
      data: {
        user_id: userA.id,
        org_id: orgA.id,
        role: 'ORG_ADMIN'
      }
    });

    projectA = await prisma.project.create({
      data: {
        name: 'Project A',
        org_id: orgA.id
      }
    });

    taskA = await prisma.task.create({
      data: {
        title: 'Task A',
        org_id: orgA.id,
        project_id: projectA.id
      }
    });

    tokenA = jwt.sign({ sub: userA.id }, JWT_SECRET);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test('GET /tasks/:id - Cross-tenant access attempt must return 403 Forbidden', async () => {
    const response = await request(app)
      .get(`/tasks/${taskA.id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .set('x-org-id', orgB.id);

    expect(response.status).toBe(403);
  });

  test('POST /tasks/:id/assign - Successfully enqueues a job in background', async () => {
    const response = await request(app)
      .post(`/tasks/${taskA.id}/assign`)
      .set('Authorization', `Bearer ${tokenA}`)
      .set('x-org-id', orgA.id)
      .send({ assignee_id: userA.id });

    expect(response.status).toBe(200);
    
    // Assert that the email notification job was cleanly captured
    expect(testCapturedJobs).toHaveLength(1);
    expect(testCapturedJobs[0].jobName).toBe('send_assignment_email');
    expect(testCapturedJobs[0].jobData.taskId).toBe(taskA.id);
  });
});