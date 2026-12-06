import { PartialType, PickType } from '@nestjs/swagger';
import { CreateAppointmentDto } from './create-appointment.dto.js';

// Only the schedule and notes can change; patient and doctor are fixed once booked.
export class UpdateAppointmentDto extends PartialType(
  PickType(CreateAppointmentDto, [
    'scheduledAt',
    'durationMinutes',
    'notes',
  ] as const),
) {}
