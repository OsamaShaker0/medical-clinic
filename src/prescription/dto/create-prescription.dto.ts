import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from 'class-validator';

export class PrescriptionItemDto {
  @IsUUID()
  drugId: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  dosage: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  frequencyPerDay: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  duration: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  quantity: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(500)
  instructions: string;
}

export class CreatePrescriptionDto {
  @IsUUID()
  appointmentId: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => PrescriptionItemDto)
  items: PrescriptionItemDto[];
}
