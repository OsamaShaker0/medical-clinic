import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateHealthRecordDto } from './dto/create-health-record.dto.js';
import { UpdateHealthRecordDto } from './dto/update-health-record.dto.js';
import { Repository } from 'typeorm';
import { HealthRecord } from './entities/health-record.entity.js';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class HealthRecordService {
  constructor(
    @InjectRepository(HealthRecord)
    private readonly healthRecordRepo: Repository<HealthRecord>,
  ) {}

  public async create(dto: CreateHealthRecordDto) {
    // if patient has already record do not create new one
    let record = this.healthRecordRepo.create(dto);
    return await this.healthRecordRepo.save(record);
  }

  public async findAll() {
    return await this.healthRecordRepo.find();
  }

  public async findOne(id: string) {
    return await this.healthRecordRepo.findOne({ where: { id } });
  }

  public async update(id: string, dto: UpdateHealthRecordDto) {
    let record = await this.findOne(id);
    if (record == null) {
      throw new BadRequestException('Health Record is not exist');
    }
    record.bloodType = dto.bloodType ? dto.bloodType : record.bloodType;
    record.patient = dto.patient ? dto.patient : record.patient;
    record.pastOperations = dto.pastOperations
      ? dto.pastOperations
      : record.pastOperations;
    record.reportChronicDisaese = dto.reportChronicDisaese
      ? dto.reportChronicDisaese
      : record.reportChronicDisaese;
    return await this.healthRecordRepo.save(record);
  }

  public async remove(id: string) {
    let record = await this.findOne(id);
    if (record) {
      return await this.healthRecordRepo.delete(id);
    }
  }
}
