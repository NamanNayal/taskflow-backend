import { prisma } from '../config/db.js'; 
import { AppError } from '../utils/AppError.js'; 
import { enqueueEmailNotification } from '../queue/email.queue.js';

export const assignTask = async (orgId, taskId, assigneeId) => {
  // 1. Verify task belongs to the authenticated user's org
  const task = await prisma.task.findFirst({
    where: { 
      id: taskId, 
      org_id: orgId, 
      deleted_at: null 
    },
    include: { project: true }
  });

  if (!task) {
    throw new AppError('Task not found in this organization', 'NOT_FOUND', 404);
  }

  // 2. Verify assignee belongs to the organization
  const member = await prisma.orgMember.findUnique({
    where: { 
      user_id_org_id: { user_id: assigneeId, org_id: orgId } 
    },
    include: { user: true }
  });

  if (!member) {
    throw new AppError('Assignee is not a member of this organization', 'BAD_REQUEST', 400);
  }

  // 3. Prevent Duplicate Assignments
  const existingAssignment = await prisma.taskAssignment.findFirst({
    where: { task_id: taskId, user_id: assigneeId }
  });

  if (existingAssignment) {
    throw new AppError('User is already assigned to this task', 'CONFLICT', 409);
  }

  // 4. Create Assignment
  const assignment = await prisma.taskAssignment.create({
    data: { task_id: taskId, user_id: assigneeId }
  });

  // 5. Enqueue Background Job with Fallback Strategy
  try {
    const job = await enqueueEmailNotification('send_assignment_email', {
      to: member.user.email,
      subject: `New Task Assigned: ${task.title}`,
      body: `You have been assigned to task "${task.title}" in project "${task.project.name}".`
    });
    
    // Return both the assignment and the job ID back to the controller
    return { assignment, job_id: job.id };
    
  } catch (queueError) {
    // Rollback: If Redis fails, undo the DB write
    await prisma.taskAssignment.delete({ where: { id: assignment.id } });
    throw new AppError('Failed to queue assignment email. Assignment aborted.', 'QUEUE_ERROR', 500);
  }
};
export const createTask = async (orgId, data) => {
  // Ensure the project belongs to the organization before creating the task
  const project = await prisma.project.findFirst({
    where: { id: data.project_id, org_id: orgId, deleted_at: null }
  });

  if (!project) {
    throw new AppError('Project not found in this organization', 'NOT_FOUND', 404);
  }

  return await prisma.task.create({
    data: { ...data, org_id: orgId }
  });
};

export const getTasks = async (orgId, filters, pagination) => {
  const { skip, take, page, limit } = pagination;
  const { status, priority, assignee, startDate, endDate, project_id } = filters;

  // Build the dynamic where clause for multi-tenant and soft-delete compliance
  const where = { 
    org_id: orgId, 
    deleted_at: null 
  };

  if (project_id) where.project_id = project_id;
  if (status) where.status = status;
  if (priority) where.priority = priority;
  
  if (assignee) {
    where.assignments = { some: { user_id: assignee } };
  }

  // Assuming you add 'due_date' to your schema
  if (startDate || endDate) {
    where.due_date = {};
    if (startDate) where.due_date.gte = new Date(startDate);
    if (endDate) where.due_date.lte = new Date(endDate);
  }

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where,
      skip,
      take,
      include: {
        assignments: { select: { user: { select: { id: true, name: true, email: true } } } }
      },
      orderBy: { created_at: 'desc' }
    }),
    prisma.task.count({ where })
  ]);

  return { tasks, total, page, limit };
};

export const updateTask = async (orgId, taskId, data) => {
  const task = await prisma.task.findFirst({
    where: { id: taskId, org_id: orgId, deleted_at: null }
  });

  if (!task) throw new AppError('Task not found', 'NOT_FOUND', 404);

  return await prisma.task.update({
    where: { id: taskId },
    data
  });
};

export const deleteTask = async (orgId, taskId) => {
  const task = await prisma.task.findFirst({
    where: { id: taskId, org_id: orgId, deleted_at: null }
  });

  if (!task) throw new AppError('Task not found', 'NOT_FOUND', 404);

  // Soft delete bonus requirement
  await prisma.task.update({
    where: { id: taskId },
    data: { deleted_at: new Date() }
  });
};

export const unassignTask = async (orgId, taskId, assigneeId) => {
  const task = await prisma.task.findFirst({
    where: { id: taskId, org_id: orgId }
  });

  if (!task) throw new AppError('Task not found', 'NOT_FOUND', 404);

  await prisma.taskAssignment.deleteMany({
    where: { task_id: taskId, user_id: assigneeId }
  });
};

export const getProjectDashboard = async (orgId, projectId) => {
  const project = await prisma.project.findFirst({
    where: { id: projectId, org_id: orgId, deleted_at: null }
  });

  if (!project) throw new AppError('Project not found', 'NOT_FOUND', 404);

  const statusCounts = await prisma.task.groupBy({
    by: ['status'],
    where: { project_id: projectId, org_id: orgId, deleted_at: null },
    _count: { status: true }
  });

  // Format into a clean object (e.g., { TODO: 5, IN_PROGRESS: 2 })
  return statusCounts.reduce((acc, curr) => {
    acc[curr.status] = curr._count.status;
    return acc;
  }, {});
};