import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PastOperations } from './entities/past-operation.entity.js';
import { Repository } from 'typeorm';
import { PastOperationDto } from './dto/create-past-operations.dto.js';

@Injectable()
export class PastOperationsService {
  constructor(
    @InjectRepository(PastOperations)
    private readonly pastOperationsRepo: Repository<PastOperations>,
  ) {}

  public async findOpertionByName(name: string) {
    return await this.pastOperationsRepo.findOne({
      where: { operationName: name },
    });
  }

  public async createOperation(dto: PastOperationDto) {
    let operation = await this.findOpertionByName(dto.operationName);
    if (operation) {
      throw new BadRequestException('Operation is already exist ');
    }
    operation = this.pastOperationsRepo.create(dto);
    return await this.pastOperationsRepo.save(operation);
  }

  public async updateOperation(name: string) {
    let operation = await this.findOpertionByName(name);
    if (!operation) {
      throw new BadRequestException('Disease is not exist ');
    }
    operation.operationName = name;
    return await this.pastOperationsRepo.save(operation);
  }

  public async deleteOperation(name: string) {
    let operation = await this.findOpertionByName(name);
    if (operation) {
      await this.pastOperationsRepo.delete(operation);
    }
  }
}
