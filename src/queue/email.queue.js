import { Queue } from 'bullmq';
import { redisConnection } from './connection.js';

export const emailQueue = new Queue('email_notifications', { connection: redisConnection });

export const testCapturedJobs = [];

export const enqueueEmailNotification = async (jobName, jobData) => {
  if (process.env.NODE_ENV === 'test') {
    testCapturedJobs.push({ jobName, jobData });
    console.log(`[Test Mode] Captured job ${jobName}`);
    return { id: `mock-job-${Date.now()}` };
  }

  const job = await emailQueue.add(jobName, jobData, {
    attempts: 4, 
    backoff: {
      type: 'exponential',
      delay: 1000 
    },

    jobId: `assign_${jobData.taskId}_${jobData.assigneeId}` 
  });
  
  console.log(`[Queue] Added job ${job.id} to email_notifications`);
  return job;
};