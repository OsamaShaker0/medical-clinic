import { Body, Controller, Post } from '@nestjs/common';
import { LoginDto } from '../dtos/login.dto.js';
import { VerifyEamilDto } from '../dtos/verify-email.dto.js';
import { ForgetPasswordDto } from '../dtos/forget-password.dto.js';
import { ResetPasswordDto } from '../dtos/reset-password.dto.js';
import { AuthReceptionistService } from '../services/auth-receptionist.service.js';
import { CreateReceptionistDto } from '../../receptionist/dto/create-receptionist.dto.js';
import { Public } from '../decorators/public.decorators.js';
import { RefreshTokenDto } from '../dtos/refresh-token.dto.js';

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
  @Post('verify-emails')
  public async verifyEmail(@Body() dto: VerifyEamilDto) {
    return this.authReceptionistService.verifyEmail(dto);
  }

  @Public()
  @Post('forget-passwords')
  public async forgetPassword(@Body() dto: ForgetPasswordDto) {
    return this.authReceptionistService.forgetPassword(dto);
  }

  @Public()
  @Post('reset-passwords')
  public async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authReceptionistService.resetPassword(dto);
  }

  @Public()
  @Post('refersh-tokens')
  public async generateTokens(@Body() dto: RefreshTokenDto) {
    return this.authReceptionistService.refreshTokens(dto);
  }
}
