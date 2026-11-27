import { Injectable } from '@nestjs/common';
import { CreateHealthRecordDto } from './dto/create-health-record.dto.js';
import { UpdateHealthRecordDto } from './dto/update-health-record.dto.js';

@Injectable()
export class HealthRecordService {
  create(createHealthRecordDto: CreateHealthRecordDto) {
    return 'This action adds a new healthRecord';
  }

  findAll() {
    return `This action returns all healthRecord`;
  }

  findOne(id: number) {
    return `This action returns a #${id} healthRecord`;
  }

  update(id: number, updateHealthRecordDto: UpdateHealthRecordDto) {
    return `This action updates a #${id} healthRecord`;
  }

  remove(id: number) {
    return `This action removes a #${id} healthRecord`;
  }
}
