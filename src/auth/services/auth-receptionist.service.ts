import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

import { LoginDto } from '../dtos/login.dto.js';
import { HashingProvider } from '../providers/hashing.provider.js';
import { Payload, TokensProvider } from '../providers/tokens.provider.js';
import { MailService } from '../../mail/mail.service.js';
import { ConfigService } from '@nestjs/config';
import { VerifyEmailDto } from '../dtos/verify-email.dto.js';
import { ForgetPasswordDto } from '../dtos/forget-password.dto.js';
import { ResetPasswordDto } from '../dtos/reset-password.dto.js';
import { CreateReceptionistDto } from '../../receptionist/dto/create-receptionist.dto.js';
import { ReceptionistService } from '../../receptionist/receptionist.service.js';
import { RefreshTokenDto } from '../dtos/refresh-token.dto.js';
import { ResendVerificationDto } from '../dtos/resend-verification.dto.js';
@Injectable()
export class AuthReceptionistService {
  constructor(
    private readonly receptionistService: ReceptionistService,

    private readonly hashingProvider: HashingProvider,

    private readonly tokensProvider: TokensProvider,

    private readonly mailService: MailService,

    private readonly configService: ConfigService,
  ) {}

  public async registerReceptionist(dto: CreateReceptionistDto) {
    const { receptionist, verifyEmailToken } =
      await this.receptionistService.create(dto);
    const emailObj = {
      from: this.configService.getOrThrow('email.user'),
      to: receptionist.email,
      subject: 'Verify Email',
      html: `<p>Your verification code is:</p>
                 <h2>${verifyEmailToken}</h2>
                 <p>Please use this code to verify your email address.</p>`,
    };
    await this.mailService.sendEmail(emailObj);
    return { msg: 'Receptionist created , please check your email' };
  }

  public async loginReceptionist(dto: LoginDto) {
    const user = await this.receptionistService.findOneByEmail(dto.email);
    if (user == null || !user.isVerified) {
      throw new BadRequestException('Invalid Credentials');
    }

    const isMatch = await this.hashingProvider.compare(
      dto.password,
      user.hashedPassword,
    );
    if (!isMatch) {
      throw new BadRequestException('Invalid Credentials');
    }
    const { accessToken, refreshToken } =
      await this.tokensProvider.createTokens({
        id: user.id,
        role: user.role,
      });

    await this.receptionistService.updateHashedRefreshToken(user, refreshToken);

    return { accessToken, refreshToken };
  }

  public async verifyEmail(dto: VerifyEmailDto) {
    const user = await this.receptionistService.findOneByEmail(dto.email);
    if (!user || !user.hashedVerifyEmailToken) {
      throw new BadRequestException('Invalid Credentials');
    }

    const isMatch = await this.hashingProvider.compare(
      dto.token,
      user.hashedVerifyEmailToken,
    );
    if (!isMatch) {
      throw new BadRequestException('Invalid Credentials');
    }
    if (
      !user.verifyEmailTokenExpiresAt ||
      user.verifyEmailTokenExpiresAt < new Date()
    ) {
      throw new BadRequestException(
        'Verification code expired, please request a new one',
      );
    }
    await this.receptionistService.updateVerifyEmail(user);
    return { msg: 'Email is verified' };
  }

  public async forgetPassword(dto: ForgetPasswordDto) {
    const receptionist = await this.receptionistService.findOneByEmail(
      dto.email,
    );

    if (receptionist) {
      const token = await this.tokensProvider.forgetPasswordToken();

      const hashedToken = await this.hashingProvider.hash(token);

      await this.receptionistService.updateforgetPassword(
        receptionist,
        hashedToken,
      );

      const emailObj = {
        from: this.configService.getOrThrow('email.user'),
        to: receptionist.email,
        subject: 'Forget Password',
        html: `
              <p>Your password reset code is:</p>
              <h2>${token}</h2>
              <p>Please use this code to reset your password.</p>
            `,
      };

      await this.mailService.sendEmail(emailObj);
    }

    return {
      msg: 'If the email exists, a reset code has been sent.',
    };
  }

  public async resetPassword(dto: ResetPasswordDto) {
    const receptionist = await this.receptionistService.findOneByEmail(
      dto.email,
    );
    if (!receptionist || !receptionist?.hashedForgetPasswordToken) {
      throw new BadRequestException('You do not have a reset code');
    }
    const isMatch = await this.hashingProvider.compare(
      dto.token,
      receptionist.hashedForgetPasswordToken,
    );
    if (!isMatch) {
      throw new BadRequestException('Invalid Credentials');
    }

    if (
      !receptionist.forgetPasswordTokenExpiresAt ||
      receptionist.forgetPasswordTokenExpiresAt < new Date()
    ) {
      throw new BadRequestException(
        'Reset code expired, please request a new one',
      );
    }

    await this.receptionistService.updateResetPassword(
      receptionist,
      dto.newPassword,
    );
    return { msg: 'your password updated' };
  }

  public async refreshTokens(dto: RefreshTokenDto) {
    const payload: Payload = await this.tokensProvider.decodeAccessToken(
      dto.accessToken,
    );
    if (!payload) {
      throw new BadRequestException('Please provide last access token');
    }
    const receptionist = await this.receptionistService.findOneById(payload.id);
    if (
      !receptionist ||
      receptionist.hashedRefreshToken == null ||
      !receptionist.refreshTokenExpiresAt ||
      receptionist.refreshTokenExpiresAt < new Date()
    ) {
      throw new ForbiddenException('Not allowed to access this route');
    }
    const isMatch = await this.hashingProvider.compare(
      dto.refreshToken,
      receptionist.hashedRefreshToken,
    );
    if (!isMatch) {
      throw new ForbiddenException('Not allowed to access this route');
    }
    const newPayload = { id: receptionist.id, role: receptionist.role };
    const tokens = await this.tokensProvider.createTokens(newPayload);
    await this.receptionistService.updateHashedRefreshToken(
      receptionist,
      tokens.refreshToken,
    );
    return tokens;
  }

  public async logout(receptionistId: string) {
    const receptionist =
      await this.receptionistService.findOneById(receptionistId);
    if (receptionist) {
      await this.receptionistService.removeRefreshToken(receptionist);
    }
    return { msg: 'Logged out' };
  }

  public async resendVerification(dto: ResendVerificationDto) {
    const receptionist = await this.receptionistService.findOneByEmail(
      dto.email,
    );

    if (receptionist && !receptionist.isVerified) {
      const verifyEmailToken =
        await this.receptionistService.createNewVerifyEmailToken(receptionist);
      const emailObj = {
        from: this.configService.getOrThrow('email.user'),
        to: receptionist.email,
        subject: 'Verify Email',
        html: `<p>Your verification code is:</p>
               <h2>${verifyEmailToken}</h2>
               <p>Please use this code to verify your email address.</p>`,
      };
      await this.mailService.sendEmail(emailObj);
    }

    return {
      msg: 'If the email exists and is not verified, a new code has been sent.',
    };
  }
}
