import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PastOperations } from './entities/past-operation.entity.js';
import { PastOperationDto } from './dto/create-past-operations.dto.js';

// Adds and removes past operations on a patient's health record.
// The caller checks that the health record exists.
@Injectable()
export class PastOperationsService {
  constructor(
    @InjectRepository(PastOperations)
    private readonly pastOperationsRepo: Repository<PastOperations>,
  ) {}

  public async add(healthRecordId: string, dto: PastOperationDto) {
    const operation = this.pastOperationsRepo.create({
      healthRecord: { id: healthRecordId },
      operationName: dto.operationName,
      operationDate: dto.operationDate,
      notes: dto.notes,
    });
    return await this.pastOperationsRepo.save(operation);
  }

  public async remove(healthRecordId: string, operationId: string) {
    const operation = await this.pastOperationsRepo.findOne({
      where: { id: operationId, healthRecord: { id: healthRecordId } },
    });
    if (!operation) {
      throw new NotFoundException('Operation not found on this record');
    }
    await this.pastOperationsRepo.remove(operation);
    return { msg: 'Operation removed from the record' };
  }
}
