import { Module } from '@nestjs/common';
import { PrescriptionService } from './prescription.service.js';
import { PrescriptionController } from './prescription.controller.js';
import { DrugService } from './drug.service.js';
import { DrugController } from './drug.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PrescriptionItem } from './entities/prescription-items.entity.js';
import { Drug } from './entities/drug.entity.js';
import { Prescription } from './entities/prescription.entity.js';
import { Appointment } from '../appointment/entities/appointment.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Prescription,
      PrescriptionItem,
      Drug,
      Appointment,
    ]),
  ],
  controllers: [PrescriptionController, DrugController],
  providers: [PrescriptionService, DrugService],
})
export class PrescriptionModule {}
