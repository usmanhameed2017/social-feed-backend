import { Queue } from "bullmq";
import { redisConfigOptions } from "../redis/connection";

// OTP email queue
const otpEmailQueue: Queue = new Queue("otpEmailQueue", {
    connection: redisConfigOptions, 
    defaultJobOptions: {
        attempts: 3,
        backoff: { type: 'exponential', delay: 3000 },
        removeOnComplete: 1000,
        removeOnFail: 1000
    }
});

// Queue name
const queueName = otpEmailQueue.name;

// Attach handlers
otpEmailQueue.on("error", (error) => console.error(`${queueName} error:`, error.message));
otpEmailQueue.on("paused", () => console.log(`${queueName} paused`));
otpEmailQueue.on("waiting", (job) => console.log(`${job.name} is waiting`));
otpEmailQueue.on("cleaned", (cleaned) => console.log(`${queueName} cleaned:`, cleaned));

export default otpEmailQueue;