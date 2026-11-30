import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ReportChronicDisaese } from './entities/report-chronic-disease.entity.js';
import { Repository } from 'typeorm';
import { ReportDiseaseDto } from './dtos/report-disease.dto.js';

@Injectable()
export class ReportDiseaseService {
  constructor(
    @InjectRepository(ReportChronicDisaese)
    private readonly reportDiseaseRepo: Repository<ReportChronicDisaese>,
  ) {}
  public async findReportDiseaseId(id: string) {
    return await this.reportDiseaseRepo.findOne({ where: { id } });
  }

  public async createChronicDisease(dto: ReportDiseaseDto) {
    let report = this.reportDiseaseRepo.create(dto);
    return await this.reportDiseaseRepo.save(report);
  }

  public async deleteDisaese(id: string) {
    let disease = await this.findReportDiseaseId(id);
    if (disease) {
      await this.reportDiseaseRepo.delete(disease);
    }
  }
}
