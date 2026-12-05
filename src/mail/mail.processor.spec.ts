import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ConfigService } from '@nestjs/config';
import type { Job } from 'bullmq';
import { MailProcessor } from './mail.processor.js';

const { sendMail } = vi.hoisted(() => ({ sendMail: vi.fn() }));

vi.mock('nodemailer', () => ({
  createTransport: vi.fn(() => ({ sendMail })),
}));

const email = {
  from: 'clinic@test.com',
  to: 'doc@test.com',
  subject: 'Verify Email',
  html: '<p>123456</p>',
};

describe('MailProcessor', () => {
  let processor: MailProcessor;

  beforeEach(() => {
    sendMail.mockReset();
    sendMail.mockResolvedValue(undefined);
    const config = { getOrThrow: vi.fn().mockReturnValue('value') };
    processor = new MailProcessor(config as unknown as ConfigService);
  });

  it('sends the email from the job data', async () => {
    await processor.process({ data: email } as Job<typeof email>);

    expect(sendMail).toHaveBeenCalledWith({
      from: 'Medical Clinic <clinic@test.com>',
      to: 'doc@test.com',
      subject: 'Verify Email',
      html: '<p>123456</p>',
    });
  });

  it('throws when sending fails so BullMQ can retry', async () => {
    sendMail.mockRejectedValue(new Error('SMTP error'));

    await expect(
      processor.process({ data: email } as Job<typeof email>),
    ).rejects.toThrow('SMTP error');
  });
});
