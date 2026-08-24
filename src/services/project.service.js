import { prisma } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

export const createProject = async (orgId, data) => {
  return await prisma.project.create({
    data: {
      ...data,
      org_id: orgId
    }
  });
};

export const getProjects = async (orgId, pagination) => {
  const { skip, take, page, limit } = pagination;

  const [projects, total] = await Promise.all([
    prisma.project.findMany({
      where: { org_id: orgId, deleted_at: null },
      skip,
      take,
      orderBy: { created_at: 'desc' }
    }),
    prisma.project.count({
      where: { org_id: orgId, deleted_at: null }
    })
  ]);

  return { projects, total, page, limit };
};

export const getProjectById = async (orgId, projectId) => {
  const project = await prisma.project.findFirst({
    where: { id: projectId, org_id: orgId, deleted_at: null }
  });

  if (!project) {
    throw new AppError('Project not found', 'PROJECT_NOT_FOUND', 404);
  }

  return project;
};

export const updateProject = async (orgId, projectId, data) => {
  // First, ensure it exists and belongs to the org
  await getProjectById(orgId, projectId); 

  return await prisma.project.update({
    where: { id: projectId },
    data
  });
};

export const deleteProject = async (orgId, projectId) => {
  await getProjectById(orgId, projectId); 

  // Implementing Soft Delete Bonus requirement
  await prisma.project.update({
    where: { id: projectId },
    data: { deleted_at: new Date() }
  });
};