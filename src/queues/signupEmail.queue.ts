import { Queue } from "bullmq";
import { redisConfigOptions } from "../redis/connection";

// Signup email queue
const signupEmailQueue: Queue = new Queue("signupEmailQueue", { 
    connection: redisConfigOptions, 
    defaultJobOptions: {
        attempts: 3,
        backoff: { type: 'exponential', delay: 3000 },
        removeOnComplete: 1000,
        removeOnFail: 1000
    }
});

// Queue name
const queueName = signupEmailQueue.name;

// Attach handlers
signupEmailQueue.on("error", (error) => console.error(`${queueName} error:`, error.message));
signupEmailQueue.on("paused", () => console.log(`${queueName} paused`));
signupEmailQueue.on("waiting", (job) => console.log(`${job.name} is waiting`));
signupEmailQueue.on("cleaned", (cleaned) => console.log(`${queueName} cleaned:`, cleaned));

export default signupEmailQueue;