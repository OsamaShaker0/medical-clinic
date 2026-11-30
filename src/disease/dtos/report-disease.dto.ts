import {
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { HealthRecord } from '../../health-record/entities/health-record.entity.js';
import { ChronicDisease } from '../entities/chronic-disease.entity.js';

export class ReportDiseaseDto {
  @IsNotEmpty()
  healthRecord: HealthRecord;
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  chronicDisaese: ChronicDisease[];
  @IsNotEmpty()
  @IsDateString()
  diagnosticDate: string;
  @IsOptional()
  @IsString()
  note?: string;
}
