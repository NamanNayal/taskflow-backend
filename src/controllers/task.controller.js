import * as taskService from '../services/task.service.js';
import { getPaginationOptions, formatPaginatedResponse } from '../utils/pagination.js';

export const createTask = async (req, res, next) => {
  try {
    const task = await taskService.createTask(req.org_id, req.body);
    res.status(201).json({ data: task, code: 'SUCCESS', details: {} });
  } catch (error) {
    next(error);
  }
};

export const getTasks = async (req, res, next) => {
  try {
    const { page, limit, status, priority, assignee, startDate, endDate, project_id } = req.query;
    const pagination = getPaginationOptions(page, limit);
    const filters = { status, priority, assignee, startDate, endDate, project_id };

    const result = await taskService.getTasks(req.org_id, filters, pagination);
    
    const formattedResponse = formatPaginatedResponse(result.tasks, result.total, result.page, result.limit);
    res.status(200).json(formattedResponse);
  } catch (error) {
    next(error);
  }
};

export const getTaskById = async (req, res, next) => {
  try {
    // Note: If you already have this in your file, you can keep yours!
    const task = await taskService.getTasks(req.org_id, { id: req.params.id }, getPaginationOptions(1, 1));
    res.status(200).json({ data: task.tasks[0], code: 'SUCCESS', details: {} });
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const task = await taskService.updateTask(req.org_id, req.params.id, req.body);
    res.status(200).json({ data: task, code: 'SUCCESS', details: {} });
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    await taskService.deleteTask(req.org_id, req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

// Your existing assignTask controller logic goes here
export const assignTask = async (req, res, next) => {
  try {
    const result = await taskService.assignTask(req.org_id, req.params.id, req.body.assignee_id);
    res.status(200).json({ data: result, code: 'SUCCESS', details: {} });
  } catch (error) {
    next(error);
  }
};

export const unassignTask = async (req, res, next) => {
  try {
    await taskService.unassignTask(req.org_id, req.params.id, req.body.assignee_id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

export const getProjectDashboard = async (req, res, next) => {
  try {
    const dashboard = await taskService.getProjectDashboard(req.org_id, req.params.projectId);
    res.status(200).json({ data: dashboard, code: 'SUCCESS', details: {} });
  } catch (error) {
    next(error);
  }
};