import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  MaxLength,
} from 'class-validator';

export class PastOperationDto {
  @IsNotEmpty()
  @IsString()
  @Length(2, 150)
  operationName: string;

  // format: YYYY-MM-DD
  @IsOptional()
  @IsDateString()
  operationDate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}
