import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsInt,
  IsOptional,
  IsUUID,
  Max,
  Min,
} from 'class-validator';
import { AppointmentStatusEnum } from '../enums/appointment-status.enum.js';

export class FindAppointmentsQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @IsOptional()
  @IsUUID()
  doctorId?: string;

  @IsOptional()
  @IsUUID()
  patientId?: string;

  @IsOptional()
  @IsEnum(AppointmentStatusEnum)
  status?: AppointmentStatusEnum;

  // inclusive lower bound on scheduledAt (ISO date or datetime)
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  from?: Date;

  // inclusive upper bound on scheduledAt (ISO date or datetime)
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  to?: Date;
}
