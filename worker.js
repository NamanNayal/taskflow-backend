import { Worker } from 'bullmq';
import { redisConnection } from './queue/connection.js';

console.log(' Worker started, waiting for background jobs...');

const emailWorker = new Worker(
  'email_notifications',
  async (job) => {
    console.log(`[Worker] Processing job ${job.id}: ${job.name}`);
    const { to, subject, body } = job.data;

    await new Promise((resolve) => setTimeout(resolve, 500));


    console.log(` [SUCCESS] Email sent to: ${to} | Subject: ${subject}`);
    
    return { delivered: true, processedAt: new Date().toISOString() };
  },
  {
    connection: redisConnection,
 
    limiter: {
      max: 50,
      duration: 60000 
    }
  }
);

emailWorker.on('completed', (job) => {
  console.log(` Job ${job.id} completed successfully after ${job.attemptsMade} attempt(s).`);
});

emailWorker.on('failed', (job, err) => {
  console.log(` Job ${job.id} failed. Attempt ${job.attemptsMade}/${job.opts.attempts}. Error: ${err.message}`);
  
  if (job.attemptsMade >= job.opts.attempts) {
    console.log(` Job ${job.id} exhausted all retries. Moved to Dead Letter Queue (Failed State).`);
  }
});

process.on('SIGINT', async () => {
  await emailWorker.close();
  process.exit(0);
});