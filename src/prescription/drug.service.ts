import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { Drug } from './entities/drug.entity.js';
import { CreateDrugDto } from './dto/create-drug.dto.js';
import { UpdateDrugDto } from './dto/update-drug.dto.js';
import { FindDrugsQueryDto } from './dto/find-drugs-query.dto.js';

@Injectable()
export class DrugService {
  constructor(
    @InjectRepository(Drug)
    private readonly drugRepo: Repository<Drug>,
  ) {}

  async create(dto: CreateDrugDto) {
    const existing = await this.drugRepo.findOne({
      where: { name: dto.name },
    });
    if (existing) {
      throw new ConflictException('Drug already exists');
    }

    const drug = this.drugRepo.create(dto);
    return await this.drugRepo.save(drug);
  }

  async findAll() {
    return await this.drugRepo.find({});
  }

  async findOne(id: string) {
    const drug = await this.drugRepo.findOne({ where: { id } });
    if (!drug) {
      throw new NotFoundException('Drug not found');
    }
    return drug;
  }

  async update(id: string, dto: UpdateDrugDto) {
    const drug = await this.findOne(id);

    if (dto.name && dto.name !== drug.name) {
      const existing = await this.drugRepo.findOne({
        where: { name: dto.name },
      });
      if (existing) {
        throw new ConflictException('Drug already exists');
      }
    }

    Object.assign(drug, dto);
    return await this.drugRepo.save(drug);
  }
}
