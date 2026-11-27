import { Module } from '@nestjs/common';
import { DoctorService } from './doctor.service.js';
import { DoctorController } from './doctor.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Doctor } from './entities/doctor.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Doctor])],
  controllers: [DoctorController],
  providers: [DoctorService],
})
export class DoctorModule {}
