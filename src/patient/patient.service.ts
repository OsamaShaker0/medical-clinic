import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { CreatePatientDto } from './dto/create-patient.dto.js';
import { UpdatePatientDto } from './dto/update-patient.dto.js';
import { Patient } from './entities/patient.entity.js';

const FOREIGN_KEY_VIOLATION = '23503';

@Injectable()
export class PatientService {
  constructor(
    @InjectRepository(Patient)
    private readonly patientRepo: Repository<Patient>,
  ) {}

  async create(dto: CreatePatientDto) {
    const duplicate = await this.patientRepo.findOne({
      where: {
        firstName: dto.firstName,
        middleName: dto.middleName,
        lastName: dto.lastName,
        phone: dto.phone,
        dateOfBirth: dto.dateOfBirth,
      },
    });
    if (duplicate) {
      throw new ConflictException('Patient already exists');
    }

    const patient = this.patientRepo.create(dto);
    return await this.patientRepo.save(patient);
  }

  async findAll() {
    return await this.patientRepo.find({});
  }

  async findOne(id: string) {
    const patient = await this.patientRepo.findOne({ where: { id } });
    if (!patient) {
      throw new NotFoundException('Patient not found');
    }
    return patient;
  }

  async update(id: string, dto: UpdatePatientDto) {
    const patient = await this.findOne(id);
    Object.assign(patient, dto);
    return await this.patientRepo.save(patient);
  }

  async remove(id: string) {
    const patient = await this.findOne(id);
    try {
      await this.patientRepo.remove(patient);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string } | undefined)?.code ===
          FOREIGN_KEY_VIOLATION
      ) {
        throw new ConflictException(
          'Patient has related appointments or records and cannot be deleted',
        );
      }
      throw error;
    }
    return { msg: 'Patient deleted' };
  }
}
