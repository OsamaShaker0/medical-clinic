import { Module } from '@nestjs/common';
import { AppointmentService } from './appointment.service.js';
import { AppointmentController } from './appointment.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Appointment } from './entities/appointment.entity.js';
import { MedicalAnalysis } from './entities/medical-analysis.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Appointment, MedicalAnalysis])],
  controllers: [AppointmentController],
  providers: [AppointmentService],
})
export class AppointmentModule {}
