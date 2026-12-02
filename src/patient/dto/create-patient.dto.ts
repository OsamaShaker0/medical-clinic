import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsString,
  Length,
  Matches,
  MaxDate,
} from 'class-validator';
import { PatientGenderEnum } from '../enums/patient-gender.enum.js';

export class CreatePatientDto {
  @IsNotEmpty()
  @IsString()
  @Length(2, 20)
  firstName: string;

  @IsNotEmpty()
  @IsString()
  @Length(2, 20)
  middleName: string;

  @IsNotEmpty()
  @IsString()
  @Length(2, 20)
  lastName: string;

  @IsNotEmpty()
  @IsString()
  @Matches(/^\+?[0-9]{8,15}$/, {
    message: 'phone must contain 8 to 15 digits and may start with +',
  })
  phone: string;

  @Type(() => Date)
  @IsDate()
  @MaxDate(() => new Date(), {
    message: 'dateOfBirth cannot be in the future',
  })
  dateOfBirth: Date;

  @IsNotEmpty()
  @IsString()
  address: string;

  @IsEnum(PatientGenderEnum)
  gender: PatientGenderEnum;
}
