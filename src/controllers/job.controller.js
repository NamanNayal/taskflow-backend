import * as jobService from '../services/job.service.js';

// FIXED: Added 'next' to the function parameters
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
    // FIXED: Pass the error to our global Express error handler
    next(error);
  }
};