import { forwardRef, Module } from '@nestjs/common';

import { ReceptionistService } from './receptionist.service.js';
import { ReceptionistController } from './receptionist.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Receptionist } from './entities/receptionist.entity.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Receptionist]),
    forwardRef(() => AuthModule),
  ],
  controllers: [ReceptionistController],
  providers: [ReceptionistService],
  exports: [ReceptionistService],
})
export class ReceptionistModule {}
