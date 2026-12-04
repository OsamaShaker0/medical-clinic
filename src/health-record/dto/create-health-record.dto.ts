import {
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { BloodTypeEnum } from '../enums/blood-type.enum.js';

export class CreateHealthRecordDto {
  @IsUUID()
  patientId: string;

  @IsOptional()
  @IsEnum(BloodTypeEnum)
  bloodType?: BloodTypeEnum;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  generalNotes?: string;
}
