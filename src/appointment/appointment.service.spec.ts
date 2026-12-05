import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import type { Repository } from 'typeorm';
import { AppointmentService } from './appointment.service.js';
import { Appointment } from './entities/appointment.entity.js';
import { AppointmentStatusEnum } from './enums/appointment-status.enum.js';
import { CreateAppointmentDto } from './dto/create-appointment.dto.js';
import { DoctorService } from '../doctor/doctor.service.js';
import { PatientService } from '../patient/patient.service.js';
import { type Payload } from '../auth/providers/tokens.provider.js';
import { UserRoleEnum } from '../auth/enums/users-role.enum.js';

const DOCTOR_ID = 'doctor-1';
const OTHER_DOCTOR_ID = 'doctor-2';
const PATIENT_ID = 'patient-1';

const doctor: Payload = { id: DOCTOR_ID, role: UserRoleEnum.DOCTOR };
const otherDoctor: Payload = {
  id: OTHER_DOCTOR_ID,
  role: UserRoleEnum.DOCTOR,
};
const receptionist: Payload = { id: 'rec-1', role: UserRoleEnum.RECEPTIONIST };

// a time on a fixed day far in the future, e.g. at('10:30')
const at = (time: string) => new Date(`2030-06-01T${time}:00Z`);

function makeAppointment(overrides: Record<string, unknown> = {}) {
  return {
    id: 'appt-1',
    scheduledAt: at('10:00'),
    durationMinutes: 30,
    status: AppointmentStatusEnum.PENDING,
    notes: 'old notes',
    doctor: { id: DOCTOR_ID },
    patient: { id: PATIENT_ID },
    ...overrides,
  } as unknown as Appointment;
}

function makeCreateDto(time: string, durationMinutes?: number) {
  return {
    patientId: PATIENT_ID,
    doctorId: DOCTOR_ID,
    scheduledAt: at(time),
    durationMinutes,
  } as CreateAppointmentDto;
}

describe('AppointmentService', () => {
  let appointmentRepo: {
    find: Mock;
    findOne: Mock;
    create: Mock;
    save: Mock;
    update: Mock;
  };
  let doctorService: { findOneById: Mock };
  let patientService: { findOne: Mock };
  let service: AppointmentService;

  beforeEach(() => {
    appointmentRepo = {
      find: vi.fn().mockResolvedValue([]),
      findOne: vi.fn(),
      create: vi.fn((data: unknown) => data),
      save: vi.fn((data: object) => Promise.resolve({ ...data, id: 'new-id' })),
      update: vi.fn().mockResolvedValue(undefined),
    };
    doctorService = {
      findOneById: vi
        .fn()
        .mockResolvedValue({ id: DOCTOR_ID, isVerified: true }),
    };
    patientService = {
      findOne: vi.fn().mockResolvedValue({ id: PATIENT_ID }),
    };

    service = new AppointmentService(
      appointmentRepo as unknown as Repository<Appointment>,
      doctorService as unknown as DoctorService,
      patientService as unknown as PatientService,
    );
  });

  describe('create', () => {
    beforeEach(() => {
      // create() reads the saved appointment back at the end
      appointmentRepo.findOne.mockResolvedValue(
        makeAppointment({ id: 'new-id' }),
      );
    });

    it('books an appointment when the doctor is free', async () => {
      const result = await service.create(makeCreateDto('10:00'), receptionist);

      expect(appointmentRepo.save).toHaveBeenCalledTimes(1);
      expect(result.id).toBe('new-id');
    });

    it('uses the default duration of 30 minutes', async () => {
      await service.create(makeCreateDto('10:00'), receptionist);

      expect(appointmentRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({ durationMinutes: 30 }),
      );
    });

    it('records the receptionist who booked it', async () => {
      await service.create(makeCreateDto('10:00'), receptionist);

      expect(appointmentRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({ receptionist: { id: 'rec-1' } }),
      );
    });

    it('does not set a receptionist when a doctor books it', async () => {
      await service.create(makeCreateDto('10:00'), doctor);

      const data = appointmentRepo.create.mock.calls[0][0] as object;
      expect(data).not.toHaveProperty('receptionist');
    });

    it('does not let a doctor book for another doctor', async () => {
      await expect(
        service.create(makeCreateDto('10:00'), otherDoctor),
      ).rejects.toBeInstanceOf(ForbiddenException);
      expect(appointmentRepo.save).not.toHaveBeenCalled();
    });

    it('throws when the patient does not exist', async () => {
      patientService.findOne.mockRejectedValue(
        new NotFoundException('Patient not found'),
      );

      await expect(
        service.create(makeCreateDto('10:00'), receptionist),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('throws when the doctor does not exist', async () => {
      doctorService.findOneById.mockResolvedValue(null);

      await expect(
        service.create(makeCreateDto('10:00'), receptionist),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('throws when the doctor is not verified', async () => {
      doctorService.findOneById.mockResolvedValue({
        id: DOCTOR_ID,
        isVerified: false,
      });

      await expect(
        service.create(makeCreateDto('10:00'), receptionist),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('time conflicts', () => {
    // the doctor already has an appointment from 10:00 to 10:30
    beforeEach(() => {
      appointmentRepo.find.mockResolvedValue([makeAppointment()]);
      appointmentRepo.findOne.mockResolvedValue(
        makeAppointment({ id: 'new-id' }),
      );
    });

    it.each([
      ['starts at the same time', '10:00', 30],
      ['starts in the middle', '10:15', 30],
      ['starts before and ends in the middle', '09:45', 30],
      ['is inside the existing one', '10:10', 5],
      ['contains the existing one', '09:00', 120],
    ])('rejects an appointment that %s', async (_name, time, duration) => {
      await expect(
        service.create(makeCreateDto(time, duration), receptionist),
      ).rejects.toBeInstanceOf(ConflictException);
      expect(appointmentRepo.save).not.toHaveBeenCalled();
    });

    it.each([
      ['ends exactly when the existing one starts', '09:30', 30],
      ['starts exactly when the existing one ends', '10:30', 30],
      ['is well before', '08:00', 30],
      ['is well after', '14:00', 30],
    ])('accepts an appointment that %s', async (_name, time, duration) => {
      await service.create(makeCreateDto(time, duration), receptionist);

      expect(appointmentRepo.save).toHaveBeenCalledTimes(1);
    });

    it('detects a conflict with a long appointment that started earlier', async () => {
      // 08:00 for 4 hours, so it ends at 12:00
      appointmentRepo.find.mockResolvedValue([
        makeAppointment({ scheduledAt: at('08:00'), durationMinutes: 240 }),
      ]);

      await expect(
        service.create(makeCreateDto('11:00'), receptionist),
      ).rejects.toBeInstanceOf(ConflictException);
    });
  });

  describe('findOne', () => {
    it('returns the appointment to its doctor', async () => {
      appointmentRepo.findOne.mockResolvedValue(makeAppointment());

      const result = await service.findOne('appt-1', doctor);

      expect(result.id).toBe('appt-1');
    });

    it('returns any appointment to a receptionist', async () => {
      appointmentRepo.findOne.mockResolvedValue(makeAppointment());

      const result = await service.findOne('appt-1', receptionist);

      expect(result.id).toBe('appt-1');
    });

    it("does not show a doctor another doctor's appointment", async () => {
      appointmentRepo.findOne.mockResolvedValue(makeAppointment());

      await expect(
        service.findOne('appt-1', otherDoctor),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });

    it('throws when the appointment does not exist', async () => {
      appointmentRepo.findOne.mockResolvedValue(null);

      await expect(
        service.findOne('missing', receptionist),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('reschedule', () => {
    beforeEach(() => {
      appointmentRepo.findOne.mockResolvedValue(makeAppointment());
    });

    it('moves the appointment to a free time', async () => {
      await service.reschedule(
        'appt-1',
        { scheduledAt: at('15:00') },
        receptionist,
      );

      expect(appointmentRepo.update).toHaveBeenCalledWith('appt-1', {
        scheduledAt: at('15:00'),
        durationMinutes: 30,
        notes: 'old notes',
      });
    });

    it('does not conflict with the appointment itself', async () => {
      // the only appointment found is the one being moved
      appointmentRepo.find.mockResolvedValue([makeAppointment()]);

      await service.reschedule(
        'appt-1',
        { scheduledAt: at('10:10') },
        receptionist,
      );

      expect(appointmentRepo.update).toHaveBeenCalledTimes(1);
    });

    it('rejects a time that overlaps another appointment', async () => {
      appointmentRepo.find.mockResolvedValue([
        makeAppointment({ id: 'appt-2', scheduledAt: at('15:00') }),
      ]);

      await expect(
        service.reschedule(
          'appt-1',
          { scheduledAt: at('15:10') },
          receptionist,
        ),
      ).rejects.toBeInstanceOf(ConflictException);
      expect(appointmentRepo.update).not.toHaveBeenCalled();
    });

    it('rejects a time in the past', async () => {
      await expect(
        service.reschedule(
          'appt-1',
          { scheduledAt: new Date('2000-01-01T10:00:00Z') },
          receptionist,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('only updates the notes without checking conflicts', async () => {
      await service.reschedule('appt-1', { notes: 'new notes' }, receptionist);

      expect(appointmentRepo.find).not.toHaveBeenCalled();
      expect(appointmentRepo.update).toHaveBeenCalledWith(
        'appt-1',
        expect.objectContaining({ notes: 'new notes' }),
      );
    });

    it.each([
      AppointmentStatusEnum.CHECKED_IN,
      AppointmentStatusEnum.IN_PROGRESS,
      AppointmentStatusEnum.COMPLETED,
      AppointmentStatusEnum.CANCELLED,
      AppointmentStatusEnum.NO_SHOW,
    ])('cannot change an appointment that is %s', async (status) => {
      appointmentRepo.findOne.mockResolvedValue(makeAppointment({ status }));

      await expect(
        service.reschedule('appt-1', { scheduledAt: at('15:00') }, receptionist),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('updateStatus', () => {
    it.each([
      [AppointmentStatusEnum.PENDING, AppointmentStatusEnum.CONFIRMED, receptionist],
      [AppointmentStatusEnum.PENDING, AppointmentStatusEnum.CANCELLED, receptionist],
      [AppointmentStatusEnum.CONFIRMED, AppointmentStatusEnum.CHECKED_IN, receptionist],
      [AppointmentStatusEnum.CONFIRMED, AppointmentStatusEnum.NO_SHOW, receptionist],
      [AppointmentStatusEnum.CHECKED_IN, AppointmentStatusEnum.IN_PROGRESS, doctor],
      [AppointmentStatusEnum.CHECKED_IN, AppointmentStatusEnum.CANCELLED, doctor],
      [AppointmentStatusEnum.IN_PROGRESS, AppointmentStatusEnum.COMPLETED, doctor],
    ])('allows %s -> %s', async (from, to, user) => {
      appointmentRepo.findOne.mockResolvedValue(
        makeAppointment({ status: from }),
      );

      await service.updateStatus('appt-1', { status: to }, user);

      expect(appointmentRepo.update).toHaveBeenCalledWith('appt-1', {
        status: to,
      });
    });

    it.each([
      [AppointmentStatusEnum.PENDING, AppointmentStatusEnum.COMPLETED],
      [AppointmentStatusEnum.PENDING, AppointmentStatusEnum.IN_PROGRESS],
      [AppointmentStatusEnum.CONFIRMED, AppointmentStatusEnum.COMPLETED],
      [AppointmentStatusEnum.COMPLETED, AppointmentStatusEnum.CANCELLED],
      [AppointmentStatusEnum.CANCELLED, AppointmentStatusEnum.CONFIRMED],
      [AppointmentStatusEnum.NO_SHOW, AppointmentStatusEnum.CHECKED_IN],
    ])('rejects %s -> %s', async (from, to) => {
      appointmentRepo.findOne.mockResolvedValue(
        makeAppointment({ status: from }),
      );

      await expect(
        service.updateStatus('appt-1', { status: to }, receptionist),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(appointmentRepo.update).not.toHaveBeenCalled();
    });

    it('does not let a receptionist start the visit', async () => {
      appointmentRepo.findOne.mockResolvedValue(
        makeAppointment({ status: AppointmentStatusEnum.CHECKED_IN }),
      );

      await expect(
        service.updateStatus(
          'appt-1',
          { status: AppointmentStatusEnum.IN_PROGRESS },
          receptionist,
        ),
      ).rejects.toBeInstanceOf(ForbiddenException);
      expect(appointmentRepo.update).not.toHaveBeenCalled();
    });

    it('does not let a doctor confirm or check in', async () => {
      appointmentRepo.findOne.mockResolvedValue(
        makeAppointment({ status: AppointmentStatusEnum.PENDING }),
      );

      await expect(
        service.updateStatus(
          'appt-1',
          { status: AppointmentStatusEnum.CONFIRMED },
          doctor,
        ),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });

    it("does not let a doctor change another doctor's appointment", async () => {
      appointmentRepo.findOne.mockResolvedValue(
        makeAppointment({ status: AppointmentStatusEnum.CHECKED_IN }),
      );

      await expect(
        service.updateStatus(
          'appt-1',
          { status: AppointmentStatusEnum.IN_PROGRESS },
          otherDoctor,
        ),
      ).rejects.toBeInstanceOf(ForbiddenException);
      expect(appointmentRepo.update).not.toHaveBeenCalled();
    });

    it('throws when the appointment does not exist', async () => {
      appointmentRepo.findOne.mockResolvedValue(null);

      await expect(
        service.updateStatus(
          'missing',
          { status: AppointmentStatusEnum.CONFIRMED },
          receptionist,
        ),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});
