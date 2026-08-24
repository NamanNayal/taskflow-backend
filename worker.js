import { Worker } from 'bullmq';
import { redisConnection } from './queue/connection.js';

console.log(' Worker started, waiting for background jobs...');

const emailWorker = new Worker(
  'email_notifications',
  async (job) => {
    console.log(`[Worker] Processing job ${job.id}: ${job.name}`);
    const { to, subject, body } = job.data;

    // Simulate an external API call to send an email (Mocking as allowed by the brief)
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Optional: Uncomment the lines below to simulate failures and test the retry/backoff logic!
    /*
    if (Math.random() > 0.3) {
      throw new Error('Simulated email provider timeout!');
    }
    */

    console.log(` [SUCCESS] Email sent to: ${to} | Subject: ${subject}`);
    
    return { delivered: true, processedAt: new Date().toISOString() };
  },
  {
    connection: redisConnection,
    // Task 04 Bonus: Global email rate limit — 50 emails/minute
    limiter: {
      max: 50,
      duration: 60000 
    }
  }
);

// Listeners for reporting and dead-letter queue (DLQ) tracking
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