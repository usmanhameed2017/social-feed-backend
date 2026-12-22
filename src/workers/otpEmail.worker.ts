import { type Job, Worker } from "bullmq";
import { redisConfigOptions } from "../redis/connection";
import readHTMLFile from "../utils/readHtmlFile";
import EmailService from "../services/email.service";

// OTP email job data type
type JobData = {
    fullName: string; 
    email: string; 
    OTP: string;
};

// Email Worker
const worker = new Worker("otpEmailQueue", async (job: Job<JobData>) => {
    // Send OTP Email
    if(job.name === "sendOTP")
    {
        // Job data type
        const { fullName, email, OTP } = job.data;

        // Read HTML file
        const html = readHTMLFile("forgotPasswordEmail.html");

        // Replace placeholders
        const filledHtml = html
        .replaceAll('{{fullName}}', fullName)
        .replaceAll('{{email}}', email)
        .replaceAll('{{OTP}}', OTP);

        // Send email
        const mail = new EmailService(email, "Forgot Password OTP", filledHtml);
        await mail.send();
    }
}, { connection: redisConfigOptions, concurrency: 20 });

// Attach events
worker.on("completed", (job) => console.log(`Job completed!`, job.id, job.name, job.data));
worker.on("error", (error) => console.error(`Job error:`, error.message));
worker.on("failed", (job, error) => console.log(`Job failed info:`, { jobId: job?.id, jobName: job?.name, jobData: job?.data, error }));
worker.on("paused", () => console.log(`Worker is paused`));