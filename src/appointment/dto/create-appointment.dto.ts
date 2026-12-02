import { Type } from 'class-transformer';
import {
  IsDate,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinDate,
} from 'class-validator';

export const MIN_DURATION_MINUTES = 5;
export const MAX_DURATION_MINUTES = 240;
export const DEFAULT_DURATION_MINUTES = 30;

export class CreateAppointmentDto {
  @IsUUID()
  patientId: string;

  @IsUUID()
  doctorId: string;

  @Type(() => Date)
  @IsDate()
  @MinDate(() => new Date(), {
    message: 'scheduledAt must be in the future',
  })
  scheduledAt: Date;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(MIN_DURATION_MINUTES)
  @Max(MAX_DURATION_MINUTES)
  durationMinutes?: number;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}
