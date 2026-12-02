import { IsEnum } from 'class-validator';
import { AppointmentStatusEnum } from '../enums/appointment-status.enum.js';

export class UpdateAppointmentStatusDto {
  @IsEnum(AppointmentStatusEnum)
  status: AppointmentStatusEnum;
}
