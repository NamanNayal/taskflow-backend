import { emailQueue } from '../queue/email.queue.js';
import { AppError } from '../utils/AppError.js'; 

export const getJobStatus = async (jobId) => {
  const job = await emailQueue.getJob(jobId);
  
  if (!job) {
    throw new AppError('Job not found or has expired', 'NOT_FOUND', 404);
  }

  const state = await job.getState(); 
  
  return {
    id: job.id,
    name: job.name,
    state,
    attempts_made: job.attemptsMade,
    failed_reason: job.failedReason || null,
    return_value: job.returnvalue || null,
    created_at: new Date(job.timestamp).toISOString(),
    processed_at: job.processedOn ? new Date(job.processedOn).toISOString() : null,
    finished_at: job.finishedOn ? new Date(job.finishedOn).toISOString() : null
  };
};

