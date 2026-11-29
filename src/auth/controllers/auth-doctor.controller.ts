import { Body, Controller, Post } from '@nestjs/common';
import { AuthDoctorService } from '../services/auth-doctor.service.js';
import { CreateDoctorDto } from '../../doctor/dto/create-doctor.dto.js';
import { LoginDto } from '../dtos/login.dto.js';
import { VerifyEamilDto } from '../dtos/verify-email.dto.js';
import { ForgetPasswordDto } from '../dtos/forget-password.dto.js';
import { ResetPasswordDto } from '../dtos/reset-password.dto.js';

@Controller('auth/doctors')
export class AuthController {
  constructor(private readonly authService: AuthDoctorService) {}
  @Post('register')
  public async registerDoctor(@Body() dto: CreateDoctorDto) {
    return this.authService.registerDoctor(dto);
  }
  @Post('login')
  public async loginDoctor(@Body() dto: LoginDto) {
    return this.authService.loginDoctor(dto);
  }
  @Post('verify-email')
  public async verifyEmail(@Body() dto: VerifyEamilDto) {
    return this.authService.verifyEmail(dto);
  }
  @Post('forget-password')
  public async forgetPassword(@Body() dto: ForgetPasswordDto) {
    return this.authService.forgetPassword(dto);
  }
  @Post('reset-password')
  public async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }
}
