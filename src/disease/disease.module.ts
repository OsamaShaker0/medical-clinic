import { Module } from '@nestjs/common';
import { DiseaseService } from './disease.service.js';
import { DiseaseController } from './disease.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportChronicDisaese } from './entities/report-chronic-disease.entity.js';
import { ChronicDisease } from './entities/chronic-disease.entity.js';
import { ReportDiseaseService } from './report-disease.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([ReportChronicDisaese, ChronicDisease])],
  controllers: [DiseaseController],
  providers: [DiseaseService, ReportDiseaseService],
  exports: [ReportDiseaseService],
})
export class DiseaseModule {}
