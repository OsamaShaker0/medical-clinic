import { Body, Controller, Post } from '@nestjs/common';
import { CreateDoctorDto } from '../../doctor/dto/create-doctor.dto.js';
import { LoginDto } from '../dtos/login.dto.js';
import { VerifyEamilDto } from '../dtos/verify-email.dto.js';
import { ForgetPasswordDto } from '../dtos/forget-password.dto.js';
import { ResetPasswordDto } from '../dtos/reset-password.dto.js';
import { AuthReceptionistService } from '../services/auth-receptionist.service.js';
import { CreateReceptionistDto } from '../../receptionist/dto/create-receptionist.dto.js';

@Controller('auth/receptionist')
export class AuthReceptionistController {
  constructor(
    private readonly authReceptionistService: AuthReceptionistService,
  ) {}
  @Post('register')
  public async registerDoctor(@Body() dto: CreateReceptionistDto) {
    return this.authReceptionistService.registerReceptionist(dto);
  }
  @Post('login')
  public async loginDoctor(@Body() dto: LoginDto) {
    return this.authReceptionistService.loginReceptionist(dto);
  }
  @Post('verify-email')
  public async verifyEmail(@Body() dto: VerifyEamilDto) {
    return this.authReceptionistService.verifyEmail(dto);
  }
  @Post('forget-password')
  public async forgetPassword(@Body() dto: ForgetPasswordDto) {
    return this.authReceptionistService.forgetPassword(dto);
  }
  @Post('reset-password')
  public async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authReceptionistService.resetPassword(dto);
  }
}
