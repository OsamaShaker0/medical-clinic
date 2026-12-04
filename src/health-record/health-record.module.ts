import { Module } from '@nestjs/common';
import { HealthRecordService } from './health-record.service.js';
import { HealthRecordController } from './health-record.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HealthRecord } from './entities/health-record.entity.js';
import { PastOperations } from './entities/past-operation.entity.js';
import { PastOperationsService } from './past-operations.service.js';
import { PatientModule } from '../patient/patient.module.js';
import { DiseaseModule } from '../disease/disease.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([HealthRecord, PastOperations]),
    PatientModule,
    DiseaseModule,
  ],
  controllers: [HealthRecordController],
  providers: [HealthRecordService, PastOperationsService],
})
export class HealthRecordModule {}
