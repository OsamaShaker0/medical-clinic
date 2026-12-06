import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Body, Controller, Post } from '@nestjs/common';
import { AuthDoctorService } from '../services/auth-doctor.service.js';
import { CreateDoctorDto } from '../../doctor/dto/create-doctor.dto.js';
import { LoginDto } from '../dtos/login.dto.js';
import { VerifyEmailDto } from '../dtos/verify-email.dto.js';
import { ForgetPasswordDto } from '../dtos/forget-password.dto.js';
import { ResetPasswordDto } from '../dtos/reset-password.dto.js';
import { Public } from '../decorators/public.decorators.js';
import { RefreshTokenDto } from '../dtos/refresh-token.dto.js';
import { ResendVerificationDto } from '../dtos/resend-verification.dto.js';
import { Roles } from '../decorators/roles.decorator.js';
import { CurrentUser } from '../decorators/current-user.decorator.js';
import { UserRoleEnum } from '../enums/users-role.enum.js';
import { type Payload } from '../providers/tokens.provider.js';

@ApiTags('Auth - Doctors')
@Controller('auth/doctors')
export class AuthDoctorController {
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
  public async verifyEmail(@Body() dto: VerifyEmailDto) {
    return this.authService.verifyEmail(dto);
  }

  // needs a valid access token, so it is not public
  @ApiBearerAuth()
  @Roles(UserRoleEnum.DOCTOR)
  @Post('logout')
  public async logout(@CurrentUser() user: Payload) {
    return this.authService.logout(user.id);
  }

  @Public()
  @Post('resend-verification')
  public async resendVerification(@Body() dto: ResendVerificationDto) {
    return this.authService.resendVerification(dto);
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
  @Post('refresh-tokens')
  public async generateTokens(@Body() dto: RefreshTokenDto) {
    return this.authService.refreshTokens(dto);
  }
}
