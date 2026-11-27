import { Module } from '@nestjs/common';
import { ReceptionistService } from './receptionist.service.js';
import { ReceptionistController } from './receptionist.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Receptionist } from './entities/receptionist.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Receptionist])],
  controllers: [ReceptionistController],
  providers: [ReceptionistService],
})
export class ReceptionistModule {}
