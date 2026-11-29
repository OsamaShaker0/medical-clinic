import { Global, Module } from '@nestjs/common';
import {} from '@nestjs/config';
import { MailService } from './mail.service.js';
@Global()
@Module({
  imports: [],
  providers: [MailService],
  exports:[MailService]
})
export class MailModule {}
