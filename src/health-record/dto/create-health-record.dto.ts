import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  ValidateNested,
} from 'class-validator';
import { ReportChronicDisaese } from '../../disease/entities/report-chronic-disease.entity.js';
import { Patient } from '../../patient/entities/patient.entity.js';
import { PastOperations } from '../entities/past-operation.entity.js';
import { BloodTypeEnum } from '../enums/blood-type.enum.js';

export class CreateHealthRecordDto {
  @IsNotEmpty()
  patient: Patient;
  @IsNotEmpty()
  @IsEnum(BloodTypeEnum)
  bloodType: BloodTypeEnum;
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  pastOperations?: PastOperations[];
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  reportChronicDisaese?: ReportChronicDisaese[];
}
