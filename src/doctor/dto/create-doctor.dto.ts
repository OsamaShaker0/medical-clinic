import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  Length,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { DoctorSpecializationEnum } from '../enums/doctor-specialization.js';

export class CreateDoctorDto {
  @IsNotEmpty()
  @IsString()
  @Length(3, 20)
  firstName: string;
  @IsNotEmpty()
  @IsString()
  @Length(3, 20)
  middleName: string;
  @IsNotEmpty()
  @IsString()
  @Length(3, 20)
  lastName: string;
  @IsNotEmpty()
  @IsEmail()
  email: string;
  @IsNotEmpty()
  @Length(8, 40)
  @MinLength(8)
  @MaxLength(64)
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,
    {
      message:
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
    },
  )
  password: string;
  @IsNotEmpty()
  @IsString()
  phone: string;
  @IsNotEmpty()
  @IsEnum(DoctorSpecializationEnum)
  specialization: DoctorSpecializationEnum;
}
