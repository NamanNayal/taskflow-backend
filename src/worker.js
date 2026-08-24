import { Worker } from 'bullmq';
import { redisConnection } from './queue/connection.js';

console.log(' Worker process starting. Listening for jobs...');

const processEmailJob = async (job) => {
  console.log(`[Job ${job.id}] Processing email notification for ${job.data.to}`);

  await new Promise((resolve) => setTimeout(resolve, 800)); 

  if (Math.random() < 0.2) {
    throw new Error('Simulated SMTP connection timeout');
  }

  console.log(`[Job ${job.id}] Successfully sent email to ${job.data.to}`);
  return { deliveredAt: new Date().toISOString(), status: 'sent' };
};

const emailWorker = new Worker(
  'email_notifications',
  processEmailJob,
  { 
    connection: redisConnection,
    concurrency: 5 
  }
);

emailWorker.on('completed', (job, returnvalue) => {
  console.log(` [Job ${job.id}] Completed successfully. Result:`, returnvalue);
});

emailWorker.on('failed', (job, err) => {
  console.error(` [Job ${job.id}] Failed on attempt ${job.attemptsMade}/${job.opts.attempts}. Error: ${err.message}`);
});

const gracefulShutdown = async (signal) => {
  console.log(`\n Received ${signal}, shutting down worker gracefully...`);
  await emailWorker.close(); 
  console.log('Worker closed successfully.');
  process.exit(0);
};

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);