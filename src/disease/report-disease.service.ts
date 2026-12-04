import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReportChronicDisaese } from './entities/report-chronic-disease.entity.js';
import { ReportDiseaseDto } from './dtos/report-disease.dto.js';
import { DiseaseService } from './disease.service.js';

// Adds and removes chronic diseases on a patient's health record.
// The caller checks that the health record exists.
@Injectable()
export class ReportDiseaseService {
  constructor(
    @InjectRepository(ReportChronicDisaese)
    private readonly reportDiseaseRepo: Repository<ReportChronicDisaese>,

    private readonly diseaseService: DiseaseService,
  ) {}

  public async add(healthRecordId: string, dto: ReportDiseaseDto) {
    // throws NotFoundException when the disease does not exist
    const disease = await this.diseaseService.findOne(dto.chronicDiseaseId);

    const existing = await this.reportDiseaseRepo.findOne({
      where: {
        healthRecord: { id: healthRecordId },
        chronicDisease: { id: disease.id },
      },
    });
    if (existing) {
      throw new ConflictException('This disease is already on the record');
    }

    const report = this.reportDiseaseRepo.create({
      healthRecord: { id: healthRecordId },
      chronicDisease: { id: disease.id },
      diagnosticDate: dto.diagnosticDate,
      notes: dto.notes,
    });
    const saved = await this.reportDiseaseRepo.save(report);

    return await this.reportDiseaseRepo.findOne({
      where: { id: saved.id },
      relations: { chronicDisease: true },
    });
  }

  public async remove(healthRecordId: string, reportId: string) {
    const report = await this.reportDiseaseRepo.findOne({
      where: { id: reportId, healthRecord: { id: healthRecordId } },
    });
    if (!report) {
      throw new NotFoundException('Disease report not found on this record');
    }
    await this.reportDiseaseRepo.remove(report);
    return { msg: 'Disease removed from the record' };
  }
}
