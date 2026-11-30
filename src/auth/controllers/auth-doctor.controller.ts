import { Body, Controller, Post } from '@nestjs/common';
import { AuthDoctorService } from '../services/auth-doctor.service.js';
import { CreateDoctorDto } from '../../doctor/dto/create-doctor.dto.js';
import { LoginDto } from '../dtos/login.dto.js';
import { VerifyEamilDto } from '../dtos/verify-email.dto.js';
import { ForgetPasswordDto } from '../dtos/forget-password.dto.js';
import { ResetPasswordDto } from '../dtos/reset-password.dto.js';
import { Public } from '../decorators/public.decorators.js';
import { Roles } from '../decorators/roles.decorator.js';
import { UserRoleEnum } from '../enums/users-role.enum.js';
import { RefreshTokenDto } from '../dtos/refresh-token.dto.js';

@Roles(UserRoleEnum.DOCTOR)
@Controller('auth/doctors')
export class AuthController {
  constructor(private readonly authService: AuthDoctorService) {}

  @Public()
  @Post('register')
  public async registerDoctor(@Body() dto: CreateDoctorDto) {
    return this.authService.registerDoctor(dto);
  }

  @Public()
  @Post('login')
  public async loginDoctor(@Body() dto: LoginDto) {
    return this.authService.loginDoctor(dto);
  }

  @Public()
  @Post('verify-email')
  public async verifyEmail(@Body() dto: VerifyEamilDto) {
    return this.authService.verifyEmail(dto);
  }

  @Public()
  @Post('forget-password')
  public async forgetPassword(@Body() dto: ForgetPasswordDto) {
    return this.authService.forgetPassword(dto);
  }

  @Public()
  @Post('reset-password')
  public async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }

  @Public()
  @Post('refersh-tokens')
  public async generateTokens(@Body() dto: RefreshTokenDto) {
    return this.authService.refreshTokens(dto);
  }
}
