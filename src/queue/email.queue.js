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

  // Task 04 Requirements: 3 retries, exponential backoff (1s -> 2s -> 4s)
  // Note: 'attempts: 4' means 1 initial run + 3 retries.
  const job = await emailQueue.add(jobName, jobData, {
    attempts: 4, 
    backoff: {
      type: 'exponential',
      delay: 1000 // Retry 1 = 1s, Retry 2 = 2s, Retry 3 = 4s
    },
    // Bonus: Deduplicate jobs with the same ID within the system
    // Using task ID and user ID guarantees we don't send duplicates
    jobId: `assign_${jobData.taskId}_${jobData.assigneeId}` 
  });
  
  console.log(`[Queue] Added job ${job.id} to email_notifications`);
  return job;
};