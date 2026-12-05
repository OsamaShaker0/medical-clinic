import { ServiceUnavailableException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import type { Queue } from 'bullmq';
import { MailService } from './mail.service.js';
import { SEND_EMAIL_JOB } from './mail.constants.js';

const email = {
  from: 'clinic@test.com',
  to: 'doc@test.com',
  subject: 'Verify Email',
  html: '<p>123456</p>',
};

describe('MailService', () => {
  let queue: { add: Mock };
  let service: MailService;

  beforeEach(() => {
    queue = { add: vi.fn().mockResolvedValue(undefined) };
    service = new MailService(queue as unknown as Queue);
  });

  it('puts the email in the queue', async () => {
    await service.sendEmail(email);

    expect(queue.add).toHaveBeenCalledTimes(1);
    expect(queue.add).toHaveBeenCalledWith(
      SEND_EMAIL_JOB,
      email,
      expect.anything(),
    );
  });

  it('asks BullMQ to retry a failed email', async () => {
    await service.sendEmail(email);

    const options = queue.add.mock.calls[0][2] as { attempts: number };
    expect(options.attempts).toBe(3);
  });

  it('throws when the queue is not reachable', async () => {
    queue.add.mockRejectedValue(new Error('Redis is down'));

    await expect(service.sendEmail(email)).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });
});
