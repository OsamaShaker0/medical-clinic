import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsSelect, FindOptionsWhere, In, Repository } from 'typeorm';
import { Prescription } from './entities/prescription.entity.js';
import { Drug } from './entities/drug.entity.js';
import { Appointment } from '../appointment/entities/appointment.entity.js';
import { AppointmentStatusEnum } from '../appointment/enums/appointment-status.enum.js';
import { CreatePrescriptionDto } from './dto/create-prescription.dto.js';
import { FindPrescriptionsQueryDto } from './dto/find-prescriptions-query.dto.js';
import { Payload } from '../auth/providers/tokens.provider.js';

const PRESCRIPTION_SELECT: FindOptionsSelect<Prescription> = {
  id: true,
  notes: true,
  createdAt: true,
  patient: {
    id: true,
    firstName: true,
    middleName: true,
    lastName: true,
  },
  appointment: {
    id: true,
    scheduledAt: true,
    doctor: {
      id: true,
      firstName: true,
      middleName: true,
      lastName: true,
      specialization: true,
    },
  },
  prescriptionItems: {
    id: true,
    dosage: true,
    frequencyPerDay: true,
    duration: true,
    quantity: true,
    instructions: true,
    drug: {
      id: true,
      name: true,
    },
  },
};

const PRESCRIPTION_RELATIONS = {
  patient: true,
  appointment: { doctor: true },
  prescriptionItems: { drug: true },
};

@Injectable()
export class PrescriptionService {
  constructor(
    @InjectRepository(Prescription)
    private readonly prescriptionRepo: Repository<Prescription>,

    @InjectRepository(Drug)
    private readonly drugRepo: Repository<Drug>,

    @InjectRepository(Appointment)
    private readonly appointmentRepo: Repository<Appointment>,
  ) {}

  async create(dto: CreatePrescriptionDto, user: Payload) {
    const appointment = await this.appointmentRepo.findOne({
      where: { id: dto.appointmentId },
      relations: { doctor: true, patient: true, prescription: true },
    });
    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }
    if (appointment.doctor.id !== user.id) {
      throw new ForbiddenException(
        'You can only write prescriptions for your own appointments',
      );
    }
    if (appointment.status !== AppointmentStatusEnum.IN_PROGRESS) {
      throw new BadRequestException(
        'A prescription can only be written while the appointment is in progress',
      );
    }
    if (appointment.prescription) {
      throw new ConflictException(
        'This appointment already has a prescription',
      );
    }

    const drugIds = dto.items.map((item) => item.drugId);
    const drugs = await this.drugRepo.find({ where: { id: In(drugIds) } });
    for (const drugId of drugIds) {
      const found = drugs.some((drug) => drug.id === drugId);
      if (!found) {
        throw new NotFoundException(`Drug ${drugId} not found`);
      }
    }

    const saved = await this.prescriptionRepo.manager.transaction(
      async (manager) => {
        const prescription = manager.create(Prescription, {
          notes: dto.notes,
          patient: { id: appointment.patient.id },
          prescriptionItems: dto.items.map((item) => ({
            drug: { id: item.drugId },
            dosage: item.dosage,
            frequencyPerDay: item.frequencyPerDay,
            duration: item.duration,
            quantity: item.quantity,
            instructions: item.instructions,
          })),
        });
        const result = await manager.save(prescription);

        await manager.save(Appointment, {
          id: appointment.id,
          prescription: { id: result.id },
        });

        return result;
      },
    );

    return await this.findOne(saved.id, user);
  }

  async findAll() {
    return await this.prescriptionRepo.find()
  }

  async findOne(id: string, user: Payload) {
    const prescription = await this.prescriptionRepo.findOne({
      where: { id },
      select: PRESCRIPTION_SELECT,
      relations: PRESCRIPTION_RELATIONS,
    });
    if (!prescription) {
      throw new NotFoundException('Prescription not found');
    }
    if (prescription.appointment.doctor.id !== user.id) {
      throw new ForbiddenException(
        'You do not have access to this prescription',
      );
    }
    return prescription;
  }
}
