import { Worker } from 'bullmq';
import { redisConnection } from './queue/connection.js';

console.log('👷 Worker process starting. Listening for jobs...');

const processEmailJob = async (job) => {
  console.log(`[Job ${job.id}] Processing email notification for ${job.data.to}`);
  
  // Mock external email API call (e.g., SendGrid/AWS SES)
  await new Promise((resolve) => setTimeout(resolve, 800)); 
  
  // Simulate occasional failure to test exponential backoff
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
    concurrency: 5 // ADDED: Process up to 5 emails simultaneously!
  }
);

emailWorker.on('completed', (job, returnvalue) => {
  console.log(`✅ [Job ${job.id}] Completed successfully. Result:`, returnvalue);
});

emailWorker.on('failed', (job, err) => {
  console.error(`❌ [Job ${job.id}] Failed on attempt ${job.attemptsMade}/${job.opts.attempts}. Error: ${err.message}`);
});

// ADDED: Graceful Shutdown for Docker
const gracefulShutdown = async (signal) => {
  console.log(`\n🛑 Received ${signal}, shutting down worker gracefully...`);
  // This tells BullMQ to finish active jobs and stop accepting new ones
  await emailWorker.close(); 
  console.log('Worker closed successfully.');
  process.exit(0);
};

// Listen for termination signals from Docker or your terminal (Ctrl+C)
process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);