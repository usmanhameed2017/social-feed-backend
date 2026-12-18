import nodemailer, { type Mail, type SendMailOptions, type SMTPSentMessageInfo, type SMTPTransportOptions } from "nodemailer";
import ApiError from "../utils/ApiError";
import { type MailComposerAttachment } from "nodemailer/lib/mail-composer";
const { GMAIL, GMAIL_APP_PASSWORD } = process.env;

// Configure transporter
const transporter: Mail<SMTPSentMessageInfo, SMTPTransportOptions> = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: String(GMAIL),
        pass: String(GMAIL_APP_PASSWORD)
    }
});

// Email service
class EmailService {
    // Properties
    private to: string;
    private subject: string;
    private body: string;
    private attachments: MailComposerAttachment[];

    // Constructor
    constructor(to: string, subject: string, body: string, attachments: MailComposerAttachment[] = [])
    {
        this.to = to;
        this.subject = subject;
        this.body = body;
        this.attachments = attachments;
    }

    // Method
    public async send()
    {
        // Mail options
        const mailOptions: SendMailOptions = {
            from: String(GMAIL),
            to: this.to,
            subject: this.subject,
            html: this.body,
            ...(this.attachments.length && {
                attachments: this.attachments
            })
        };

        try
        {
            const result = await transporter.sendMail(mailOptions);
            return result;
        } 
        catch(error) 
        {
            console.log("Failed to send mail", error instanceof Error ? error.message : error);
            throw new ApiError(500, `Failed to send email: ${error instanceof Error ? error.message : error}`);
        }
    }
};

export default EmailService;