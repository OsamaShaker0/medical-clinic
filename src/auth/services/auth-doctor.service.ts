import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { DoctorService } from '../../doctor/doctor.service.js';
import { CreateDoctorDto } from '../../doctor/dto/create-doctor.dto.js';
import { LoginDto } from '../dtos/login.dto.js';
import { HashingProvider } from '../providers/hashing.provider.js';
import { Payload, TokensProvider } from '../providers/tokens.provider.js';
import { MailService } from '../../mail/mail.service.js';
import { ConfigService } from '@nestjs/config';
import { VerifyEmailDto } from '../dtos/verify-email.dto.js';
import { ForgetPasswordDto } from '../dtos/forget-password.dto.js';
import { randomBytes } from 'crypto';
import { ResetPasswordDto } from '../dtos/reset-password.dto.js';
import { RefreshTokenDto } from '../dtos/refresh-token.dto.js';
import { ResendVerificationDto } from '../dtos/resend-verification.dto.js';

@Injectable()
export class AuthDoctorService {
  constructor(
    private readonly doctorsService: DoctorService,

    private readonly hashingProvider: HashingProvider,

    private readonly tokensProvider: TokensProvider,

    private readonly mailService: MailService,

    private readonly configService: ConfigService,
  ) {}

  public async registerDoctor(dto: CreateDoctorDto) {
    const { doctor, verifyEmailToken } = await this.doctorsService.create(dto);
    const emailObj = {
      from: this.configService.getOrThrow('email.user'),
      to: doctor.email,
      subject: 'Verify Email',
      html: `<p>Your verification code is:</p>
             <h2>${verifyEmailToken}</h2>
             <p>Please use this code to verify your email address.</p>`,
    };
    await this.mailService.sendEmail(emailObj);
    return { msg: 'doctor created , please check your email' };
  }

  public async loginDoctor(dto: LoginDto) {
    const user = await this.doctorsService.findOneByEmail(dto.email);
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

    await this.doctorsService.updateHashedRefreshToken(user, refreshToken);
    return { accessToken, refreshToken };
  }

  public async verifyEmail(dto: VerifyEmailDto) {
    const user = await this.doctorsService.findOneByEmail(dto.email);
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
    await this.doctorsService.updateVerifyEmail(user);
    return { msg: 'Email is verified' };
  }

  public async forgetPassword(dto: ForgetPasswordDto) {
    const doctor = await this.doctorsService.findOneByEmail(dto.email);

    if (doctor) {
      const token = await this.tokensProvider.forgetPasswordToken();

      const hashedToken = await this.hashingProvider.hash(token);

      await this.doctorsService.updateforgetPassword(doctor, hashedToken);

      const emailObj = {
        from: this.configService.getOrThrow('email.user'),
        to: doctor.email,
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
    const doctor = await this.doctorsService.findOneByEmail(dto.email);
    if (!doctor || !doctor?.hashedForgetPasswordToken) {
      throw new BadRequestException('You do not have a reset code');
    }
    const isMatch = await this.hashingProvider.compare(
      dto.token,
      doctor.hashedForgetPasswordToken,
    );
    if (!isMatch) {
      throw new BadRequestException('Invalid Credentials');
    }

    if (
      !doctor.forgetPasswordTokenExpiresAt ||
      doctor.forgetPasswordTokenExpiresAt < new Date()
    ) {
      throw new BadRequestException(
        'Reset code expired, please request a new one',
      );
    }

    await this.doctorsService.updateResetPassword(doctor, dto.newPassword);
    return { msg: 'your password updated' };
  }

  public async refreshTokens(dto: RefreshTokenDto) {
    const payload: Payload = await this.tokensProvider.decodeAccessToken(
      dto.accessToken,
    );
    if (!payload) {
      throw new BadRequestException('Please provide last access token');
    }
    const doctor = await this.doctorsService.findOneById(payload.id);
    if (
      !doctor ||
      doctor.hashedRefreshToken == null ||
      !doctor.refreshTokenExpiresAt ||
      doctor.refreshTokenExpiresAt < new Date()
    ) {
      throw new ForbiddenException('Not allowed to access this route');
    }
    const isMatch = await this.hashingProvider.compare(
      dto.refreshToken,
      doctor.hashedRefreshToken,
    );
    if (!isMatch) {
      throw new ForbiddenException('Not allowed to access this route');
    }
    const newPayload = { id: doctor.id, role: doctor.role };
    const tokens = await this.tokensProvider.createTokens(newPayload);
    await this.doctorsService.updateHashedRefreshToken(
      doctor,
      tokens.refreshToken,
    );
    return tokens;
  }

  public async logout(doctorId: string) {
    const doctor = await this.doctorsService.findOneById(doctorId);
    if (doctor) {
      await this.doctorsService.removeRefreshToken(doctor);
    }
    return { msg: 'Logged out' };
  }

  public async resendVerification(dto: ResendVerificationDto) {
    const doctor = await this.doctorsService.findOneByEmail(dto.email);

    if (doctor && !doctor.isVerified) {
      const verifyEmailToken =
        await this.doctorsService.createNewVerifyEmailToken(doctor);
      const emailObj = {
        from: this.configService.getOrThrow('email.user'),
        to: doctor.email,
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
