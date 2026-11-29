import { Injectable, RequestTimeoutException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { SendEamil } from './interfaces/send-email.interface.js';
import { tryCatch } from 'bullmq';

@Injectable()
export class MailService {
  constructor(private readonly configService: ConfigService) {}
  private async transporter() {
    const trasnport = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: this.configService.getOrThrow('email.user'),
        pass: this.configService.getOrThrow('email.pass'),
      },
    });
    return trasnport;
  }
  public async sendEmail(content: SendEamil) {
    try {
      const transporter = (await this.transporter()).sendMail({
        from: `Medical Clinic <${content.from}>`,
        to: content.to,
        subject: content.subject,
        html: content.html,
      });
    } catch (err) {
      throw new RequestTimeoutException(
        'soem thing went wrong , please try again',
      );
    }
  }
}
