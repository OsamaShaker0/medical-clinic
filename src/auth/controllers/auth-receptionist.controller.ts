import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Body, Controller, Post } from '@nestjs/common';
import { LoginDto } from '../dtos/login.dto.js';
import { VerifyEmailDto } from '../dtos/verify-email.dto.js';
import { ForgetPasswordDto } from '../dtos/forget-password.dto.js';
import { ResetPasswordDto } from '../dtos/reset-password.dto.js';
import { AuthReceptionistService } from '../services/auth-receptionist.service.js';
import { CreateReceptionistDto } from '../../receptionist/dto/create-receptionist.dto.js';
import { Public } from '../decorators/public.decorators.js';
import { RefreshTokenDto } from '../dtos/refresh-token.dto.js';
import { ResendVerificationDto } from '../dtos/resend-verification.dto.js';
import { Roles } from '../decorators/roles.decorator.js';
import { CurrentUser } from '../decorators/current-user.decorator.js';
import { UserRoleEnum } from '../enums/users-role.enum.js';
import { type Payload } from '../providers/tokens.provider.js';

@ApiTags('Auth - Receptionists')
@Controller('auth/receptionist')
export class AuthReceptionistController {
  constructor(
    private readonly authReceptionistService: AuthReceptionistService,
  ) {}

  @Public()
  @Post('register')
  public async registerDoctor(@Body() dto: CreateReceptionistDto) {
    return this.authReceptionistService.registerReceptionist(dto);
  }

  @Public()
  @Post('login')
  public async loginDoctor(@Body() dto: LoginDto) {
    return this.authReceptionistService.loginReceptionist(dto);
  }

  @Public()
  @Post('verify-email')
  public async verifyEmail(@Body() dto: VerifyEmailDto) {
    return this.authReceptionistService.verifyEmail(dto);
  }

  // needs a valid access token, so it is not public
  @ApiBearerAuth()
  @Roles(UserRoleEnum.RECEPTIONIST)
  @Post('logout')
  public async logout(@CurrentUser() user: Payload) {
    return this.authReceptionistService.logout(user.id);
  }

  @Public()
  @Post('resend-verification')
  public async resendVerification(@Body() dto: ResendVerificationDto) {
    return this.authReceptionistService.resendVerification(dto);
  }

  @Public()
  @Post('forget-password')
  public async forgetPassword(@Body() dto: ForgetPasswordDto) {
    return this.authReceptionistService.forgetPassword(dto);
  }

  @Public()
  @Post('reset-password')
  public async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authReceptionistService.resetPassword(dto);
  }

  @Public()
  @Post('refresh-tokens')
  public async generateTokens(@Body() dto: RefreshTokenDto) {
    return this.authReceptionistService.refreshTokens(dto);
  }
}
