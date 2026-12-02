import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, FindOptionsSelect, In, Not, Repository } from 'typeorm';
import { Appointment } from './entities/appointment.entity.js';
import { AppointmentStatusEnum } from './enums/appointment-status.enum.js';
import {
  CreateAppointmentDto,
  DEFAULT_DURATION_MINUTES,
  MAX_DURATION_MINUTES,
} from './dto/create-appointment.dto.js';
import { UpdateAppointmentDto } from './dto/update-appointment.dto.js';
import { UpdateAppointmentStatusDto } from './dto/update-appointment-status.dto.js';
import { DoctorService } from '../doctor/doctor.service.js';
import { PatientService } from '../patient/patient.service.js';
import { Payload } from '../auth/providers/tokens.provider.js';
import { UserRoleEnum } from '../auth/enums/users-role.enum.js';

const MINUTE_MS = 60_000;

const INACTIVE_STATUSES = [
  AppointmentStatusEnum.CANCELLED,
  AppointmentStatusEnum.NO_SHOW,
];

const RESCHEDULABLE_STATUSES = [
  AppointmentStatusEnum.PENDING,
  AppointmentStatusEnum.CONFIRMED,
];

const STATUS_TRANSITIONS: Record<
  AppointmentStatusEnum,
  AppointmentStatusEnum[]
> = {
  [AppointmentStatusEnum.PENDING]: [
    AppointmentStatusEnum.CONFIRMED,
    AppointmentStatusEnum.CANCELLED,
  ],
  [AppointmentStatusEnum.CONFIRMED]: [
    AppointmentStatusEnum.CHECKED_IN,
    AppointmentStatusEnum.CANCELLED,
    AppointmentStatusEnum.NO_SHOW,
  ],
  [AppointmentStatusEnum.CHECKED_IN]: [
    AppointmentStatusEnum.IN_PROGRESS,
    AppointmentStatusEnum.CANCELLED,
  ],
  [AppointmentStatusEnum.IN_PROGRESS]: [AppointmentStatusEnum.COMPLETED],
  [AppointmentStatusEnum.COMPLETED]: [],
  [AppointmentStatusEnum.CANCELLED]: [],
  [AppointmentStatusEnum.NO_SHOW]: [],
};

const ROLE_ALLOWED_STATUSES: Record<UserRoleEnum, AppointmentStatusEnum[]> = {
  [UserRoleEnum.RECEPTIONIST]: [
    AppointmentStatusEnum.CONFIRMED,
    AppointmentStatusEnum.CHECKED_IN,
    AppointmentStatusEnum.CANCELLED,
    AppointmentStatusEnum.NO_SHOW,
  ],
  [UserRoleEnum.DOCTOR]: [
    AppointmentStatusEnum.IN_PROGRESS,
    AppointmentStatusEnum.COMPLETED,
    AppointmentStatusEnum.CANCELLED,
  ],
};

const APPOINTMENT_SELECT: FindOptionsSelect<Appointment> = {
  id: true,
  scheduledAt: true,
  durationMinutes: true,
  status: true,
  notes: true,
  createdAt: true,
  updatedAt: true,
  doctor: {
    id: true,
    firstName: true,
    middleName: true,
    lastName: true,
    specialization: true,
  },
  patient: {
    id: true,
    firstName: true,
    middleName: true,
    lastName: true,
    phone: true,
  },
};

const APPOINTMENT_RELATIONS = { doctor: true, patient: true } as const;

@Injectable()
export class AppointmentService {
  constructor(
    @InjectRepository(Appointment)
    private readonly appointmentRepo: Repository<Appointment>,

    private readonly doctorService: DoctorService,

    private readonly patientService: PatientService,
  ) {}

  async create(dto: CreateAppointmentDto, user: Payload) {
    if (user.role === UserRoleEnum.DOCTOR && dto.doctorId !== user.id) {
      throw new ForbiddenException(
        'Doctors can only book appointments for themselves',
      );
    }

    const patient = await this.patientService.findOne(dto.patientId);

    const doctor = await this.doctorService.findOneById(dto.doctorId);
    if (!doctor || !doctor.isVerified) {
      throw new NotFoundException('Doctor not found');
    }

    const durationMinutes = dto.durationMinutes ?? DEFAULT_DURATION_MINUTES;
    await this.assertNoConflict(doctor.id, dto.scheduledAt, durationMinutes);

    const appointment = this.appointmentRepo.create({
      scheduledAt: dto.scheduledAt,
      durationMinutes,
      notes: dto.notes,
      patient: { id: patient.id },
      doctor: { id: doctor.id },
      ...(user.role === UserRoleEnum.RECEPTIONIST
        ? { receptionist: { id: user.id } }
        : {}),
    });
    const saved = await this.appointmentRepo.save(appointment);

    return await this.findOne(saved.id, user);
  }

  async findAll() {
    return await this.appointmentRepo.find({});
  }

  async findOne(id: string, user: Payload) {
    const appointment = await this.appointmentRepo.findOne({
      where: { id },
      select: APPOINTMENT_SELECT,
      relations: APPOINTMENT_RELATIONS,
    });
    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }
    this.assertAccess(appointment, user);
    return appointment;
  }

  async reschedule(id: string, dto: UpdateAppointmentDto, user: Payload) {
    const appointment = await this.findOne(id, user);

    if (!RESCHEDULABLE_STATUSES.includes(appointment.status)) {
      throw new BadRequestException(
        'Only pending or confirmed appointments can be changed',
      );
    }

    const scheduledAt = dto.scheduledAt ?? appointment.scheduledAt;
    const durationMinutes = dto.durationMinutes ?? appointment.durationMinutes;

    if (dto.scheduledAt || dto.durationMinutes) {
      if (dto.scheduledAt && dto.scheduledAt.getTime() <= Date.now()) {
        throw new BadRequestException('scheduledAt must be in the future');
      }
      await this.assertNoConflict(
        appointment.doctor.id,
        scheduledAt,
        durationMinutes,
        appointment.id,
      );
    }

    await this.appointmentRepo.update(id, {
      scheduledAt,
      durationMinutes,
      notes: dto.notes ?? appointment.notes,
    });

    return await this.findOne(id, user);
  }

  async updateStatus(
    id: string,
    dto: UpdateAppointmentStatusDto,
    user: Payload,
  ) {
    const appointment = await this.findOne(id, user);
    const next = dto.status;

    if (!STATUS_TRANSITIONS[appointment.status].includes(next)) {
      throw new BadRequestException(
        `Cannot change status from ${appointment.status} to ${next}`,
      );
    }
    if (!ROLE_ALLOWED_STATUSES[user.role].includes(next)) {
      throw new ForbiddenException('You are not allowed to set this status');
    }

    await this.appointmentRepo.update(id, { status: next });

    return await this.findOne(id, user);
  }

  private assertAccess(appointment: Appointment, user: Payload) {
    if (
      user.role === UserRoleEnum.DOCTOR &&
      appointment.doctor.id !== user.id
    ) {
      throw new ForbiddenException(
        'You do not have access to this appointment',
      );
    }
  }

  private async assertNoConflict(
    doctorId: string,
    start: Date,
    durationMinutes: number,
    excludeId?: string,
  ) {
    const startMs = start.getTime();
    const endMs = startMs + durationMinutes * MINUTE_MS;

    // any appointment that overlaps must start inside this window
    const windowStart = new Date(startMs - MAX_DURATION_MINUTES * MINUTE_MS);
    const windowEnd = new Date(endMs);

    const candidates = await this.appointmentRepo.find({
      where: {
        doctor: { id: doctorId },
        status: Not(In(INACTIVE_STATUSES)),
        scheduledAt: Between(windowStart, windowEnd),
      },
    });

    const hasConflict = candidates.some((other) => {
      if (other.id === excludeId) return false;
      const otherStart = other.scheduledAt.getTime();
      const otherEnd = otherStart + other.durationMinutes * MINUTE_MS;
      return otherStart < endMs && otherEnd > startMs;
    });

    if (hasConflict) {
      throw new ConflictException(
        'The doctor already has an appointment at this time',
      );
    }
  }
}
