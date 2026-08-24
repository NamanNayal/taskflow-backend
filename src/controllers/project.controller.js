import * as projectService from '../services/project.service.js';
import { getPaginationOptions, formatPaginatedResponse } from '../utils/pagination.js'; // Adjust path if needed

export const createProject = async (req, res, next) => {
  try {
    const project = await projectService.createProject(req.org_id, req.body);
    res.status(201).json({ data: project, code: 'SUCCESS', details: {} });
  } catch (error) {
    next(error);
  }
};

export const getProjects = async (req, res, next) => {
  try {
    const { page, limit } = req.query;
    const pagination = getPaginationOptions(page, limit);
    
    const result = await projectService.getProjects(req.org_id, pagination);
    
    // Using your flattened pagination formatter
    const formattedResponse = formatPaginatedResponse(
      result.projects, 
      result.total, 
      result.page, 
      result.limit
    );

    res.status(200).json(formattedResponse);
  } catch (error) {
    next(error);
  }
};

export const getProjectById = async (req, res, next) => {
  try {
    const project = await projectService.getProjectById(req.org_id, req.params.id);
    res.status(200).json({ data: project, code: 'SUCCESS', details: {} });
  } catch (error) {
    next(error);
  }
};

export const updateProject = async (req, res, next) => {
  try {
    const project = await projectService.updateProject(req.org_id, req.params.id, req.body);
    res.status(200).json({ data: project, code: 'SUCCESS', details: {} });
  } catch (error) {
    next(error);
  }
};

export const deleteProject = async (req, res, next) => {
  try {
    await projectService.deleteProject(req.org_id, req.params.id);
    res.status(204).send(); // 204 No Content is standard for successful deletion
  } catch (error) {
    next(error);
  }
};