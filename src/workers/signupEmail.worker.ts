import { type Job, Worker } from "bullmq";
import { redisConfigOptions } from "../redis/connection";
import readHTMLFile from "../utils/readHtmlFile";
import EmailService from "../services/email.service";

// Job data type
type JobData = { fullName: string; email: string; otp: string; };

// Email Worker
const worker = new Worker("signupEmailQueue", async (job: Job<JobData>) => {
    // Send OTP Email
    if(job.name === "signupOTP")
    {
        // Job data type
        const { fullName, email, otp } = job.data;

        // Read HTML file
        const html = readHTMLFile("signupOTPEmail.html");

        // Replace placeholders
        const filledHtml = html
        .replaceAll('{{fullName}}', fullName)
        .replaceAll('{{email}}', email)
        .replaceAll('{{accountVerificationOTP}}', otp);

        // Send email
        const mail = new EmailService(email, "Account Verification", filledHtml);
        await mail.send();
    }
}, { connection: redisConfigOptions, concurrency: 20 });

// Attach events
worker.on("completed", (job) => console.log(`Job completed!`, job.id, job.name, job.data));
worker.on("error", (error) => console.error(`Job error:`, error.message));
worker.on("failed", (job, error) => console.log(`Job failed info:`, { jobId: job?.id, jobName: job?.name, jobData: job?.data, error }));
worker.on("paused", () => console.log(`Worker is paused`));