import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HealthRecord } from './entities/health-record.entity.js';
import { CreateHealthRecordDto } from './dto/create-health-record.dto.js';
import { UpdateHealthRecordDto } from './dto/update-health-record.dto.js';
import { PatientService } from '../patient/patient.service.js';

const RECORD_RELATIONS = {
  patient: true,
  pastOperations: true,
  reportChronicDisaese: { chronicDisease: true },
};

@Injectable()
export class HealthRecordService {
  constructor(
    @InjectRepository(HealthRecord)
    private readonly healthRecordRepo: Repository<HealthRecord>,

    private readonly patientService: PatientService,
  ) {}

  public async create(dto: CreateHealthRecordDto) {
    // throws NotFoundException when the patient does not exist
    const patient = await this.patientService.findOne(dto.patientId);

    const existing = await this.healthRecordRepo.findOne({
      where: { patient: { id: patient.id } },
    });
    if (existing) {
      throw new ConflictException('This patient already has a health record');
    }

    const record = this.healthRecordRepo.create({
      patient: { id: patient.id },
      bloodType: dto.bloodType,
      generalNotes: dto.generalNotes,
    });
    const saved = await this.healthRecordRepo.save(record);

    return await this.findOne(saved.id);
  }

  public async findOne(id: string) {
    const record = await this.healthRecordRepo.findOne({
      where: { id },
      relations: RECORD_RELATIONS,
    });
    if (!record) {
      throw new NotFoundException('Health record not found');
    }
    return record;
  }

  public async findByPatient(patientId: string) {
    const record = await this.healthRecordRepo.findOne({
      where: { patient: { id: patientId } },
      relations: RECORD_RELATIONS,
    });
    if (!record) {
      throw new NotFoundException('This patient has no health record');
    }
    return record;
  }

  public async update(id: string, dto: UpdateHealthRecordDto) {
    const record = await this.healthRecordRepo.findOne({ where: { id } });
    if (!record) {
      throw new NotFoundException('Health record not found');
    }

    record.bloodType = dto.bloodType ?? record.bloodType;
    record.generalNotes = dto.generalNotes ?? record.generalNotes;
    await this.healthRecordRepo.save(record);

    return await this.findOne(id);
  }
}
