import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { ChronicDisease } from './entities/chronic-disease.entity.js';
import { CreateChronicDiseaseDto } from './dtos/create-chronic-disease.dto.js';
import { UpdateChronicDiseaseDto } from './dtos/update-chronic-disease.dto.js';

const FOREIGN_KEY_VIOLATION = '23503';

@Injectable()
export class DiseaseService {
  constructor(
    @InjectRepository(ChronicDisease)
    private readonly chronicDiseaseRepo: Repository<ChronicDisease>,
  ) {}

  public async create(dto: CreateChronicDiseaseDto) {
    const existing = await this.chronicDiseaseRepo.findOne({
      where: { name: dto.name },
    });
    if (existing) {
      throw new ConflictException('Disease already exists');
    }

    const disease = this.chronicDiseaseRepo.create(dto);
    return await this.chronicDiseaseRepo.save(disease);
  }

  // the catalog is small, so it is returned in one list
  public async findAll() {
    return await this.chronicDiseaseRepo.find({ order: { name: 'ASC' } });
  }

  public async findOne(id: string) {
    const disease = await this.chronicDiseaseRepo.findOne({ where: { id } });
    if (!disease) {
      throw new NotFoundException('Disease not found');
    }
    return disease;
  }

  public async update(id: string, dto: UpdateChronicDiseaseDto) {
    const disease = await this.findOne(id);

    if (dto.name && dto.name !== disease.name) {
      const existing = await this.chronicDiseaseRepo.findOne({
        where: { name: dto.name },
      });
      if (existing) {
        throw new ConflictException('Disease already exists');
      }
    }

    Object.assign(disease, dto);
    return await this.chronicDiseaseRepo.save(disease);
  }

  public async remove(id: string) {
    const disease = await this.findOne(id);
    try {
      await this.chronicDiseaseRepo.remove(disease);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string } | undefined)?.code ===
          FOREIGN_KEY_VIOLATION
      ) {
        throw new ConflictException(
          'Disease is used in patient records and cannot be deleted',
        );
      }
      throw error;
    }
    return { msg: 'Disease deleted' };
  }
}
