import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class VerifyEamilDto {
  @IsNotEmpty()
  @IsEmail()
  email: string;
  @IsNotEmpty()
  @IsString()
  token: string;
}
