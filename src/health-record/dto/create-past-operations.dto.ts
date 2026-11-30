import { IsArray, IsNotEmpty, IsString, ValidateNested } from 'class-validator';
import { HealthRecord } from '../entities/health-record.entity.js';

export class PastOperationDto {
  @IsNotEmpty()
  @IsString()
  operationName: string;
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  report: HealthRecord[];
}
