import { Module } from '@nestjs/common';
import { DiseaseService } from './disease.service.js';
import { DiseaseController } from './disease.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportChronicDisaese } from './entities/report-chronic-disease.entity.js';
import { ChronicDisease } from './entities/chronic-disease.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([ReportChronicDisaese, ChronicDisease])],
  controllers: [DiseaseController],
  providers: [DiseaseService],
})
export class DiseaseModule {}
