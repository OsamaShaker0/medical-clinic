import { Processor, WorkerHost } from '@nestjs/bullmq';
import { ConfigService } from '@nestjs/config';
import { type Job } from 'bullmq';
import * as nodemailer from 'nodemailer';
import { type SendEmail } from './interfaces/send-email.interface.js';
import { MAIL_QUEUE } from './mail.constants.js';

@Processor(MAIL_QUEUE)
export class MailProcessor extends WorkerHost {
  private readonly transporter: nodemailer.Transporter;

  constructor(private readonly configService: ConfigService) {
    super();
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: this.configService.getOrThrow('email.user'),
        pass: this.configService.getOrThrow('email.pass'),
      },
    });
  }

  async process(job: Job<SendEmail>) {
    const content = job.data;
    await this.transporter.sendMail({
      from: `Medical Clinic <${content.from}>`,
      to: content.to,
      subject: content.subject,
      html: content.html,
    });
  }
}
