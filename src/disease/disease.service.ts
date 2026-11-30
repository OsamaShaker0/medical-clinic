import { BadRequestException, Injectable } from '@nestjs/common';
import { ChronicDisease } from './entities/chronic-disease.entity.js';
import { CreateChronicDiseaseDto } from './dtos/create-chronic-disease.dto.js';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class DiseaseService {
  constructor(
    @InjectRepository(ChronicDisease)
    private readonly chronicDiseaseRepo: Repository<ChronicDisease>,
  ) {}

  public async findDiseaseByName(dto: CreateChronicDiseaseDto) {
    return await this.chronicDiseaseRepo.findOne({ where: { name: dto.name } });
  }

  public async createChronicDisease(dto: CreateChronicDiseaseDto) {
    let disease = await this.findDiseaseByName(dto);
    if (disease) {
      throw new BadRequestException('Disease is already exist ');
    }
    disease = this.chronicDiseaseRepo.create(dto);
    return await this.chronicDiseaseRepo.save(disease);
  }

  public async updateDisease(oldName: string, newName: string) {
    const disease = await this.findDiseaseByName({ name: oldName });
    if (!disease) {
      throw new BadRequestException('Disease is not exist ');
    }
    if (oldName !== newName) {
      const duplicate = await this.findDiseaseByName({ name: newName });
      if (duplicate) {
        throw new BadRequestException('Disease is already exist ');
      }
    }
    disease.name = newName;
    return await this.chronicDiseaseRepo.save(disease);
  }

  public async deleteDisaese(name: string) {
    let disease = await this.findDiseaseByName({ name });
    if (disease) {
      await this.chronicDiseaseRepo.delete(disease.id);
    }
  }
}
