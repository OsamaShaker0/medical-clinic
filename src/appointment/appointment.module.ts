import { Module } from '@nestjs/common';
import { AppointmentService } from './appointment.service.js';
import { AppointmentController } from './appointment.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Appointment } from './entities/appointment.entity.js';
import { MedicalAnalysis } from './entities/medical-analysis.entity.js';
import { DoctorModule } from '../doctor/doctor.module.js';
import { PatientModule } from '../patient/patient.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Appointment, MedicalAnalysis]),
    DoctorModule,
    PatientModule,
  ],
  controllers: [AppointmentController],
  providers: [AppointmentService],
  exports: [AppointmentService],
})
export class AppointmentModule {}
