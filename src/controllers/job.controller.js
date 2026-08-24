import * as jobService from '../services/job.service.js';

export const getJob = async (req, res, next) => {
  try {
    const { id } = req.params;
    const jobStatus = await jobService.getJobStatus(id);
    
    res.status(200).json({
      data: jobStatus,
      code: 'SUCCESS',
      details: {}
    });
  } catch (error) {
  
    next(error);
  }
};