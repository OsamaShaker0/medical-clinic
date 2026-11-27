import { Module } from '@nestjs/common';
import { PrescriptionService } from './prescription.service.js';
import { PrescriptionController } from './prescription.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PrescriptionItem } from './entities/prescription-items.entity.js';
import { Drug } from './entities/drug.entity.js';
import { Prescription } from './entities/prescription.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Prescription, PrescriptionItem, Drug])],
  controllers: [PrescriptionController],
  providers: [PrescriptionService],
})
export class PrescriptionModule {}
