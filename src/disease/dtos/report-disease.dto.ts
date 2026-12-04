import {
  IsDateString,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class ReportDiseaseDto {
  @IsUUID()
  chronicDiseaseId: string;

  // format: YYYY-MM-DD
  @IsDateString()
  diagnosticDate: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}
