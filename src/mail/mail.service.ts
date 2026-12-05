import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { type SendEmail } from './interfaces/send-email.interface.js';
import { MAIL_QUEUE, SEND_EMAIL_JOB } from './mail.constants.js';

@Injectable()
export class MailService {
  constructor(@InjectQueue(MAIL_QUEUE) private readonly mailQueue: Queue) {}

  public async sendEmail(content: SendEmail) {
    try {
      await this.mailQueue.add(SEND_EMAIL_JOB, content, {
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 },
        removeOnComplete: 100,
        removeOnFail: 300,
      });
    } catch {
      throw new ServiceUnavailableException(
        'Could not send the email, please try again',
      );
    }
  }
}
