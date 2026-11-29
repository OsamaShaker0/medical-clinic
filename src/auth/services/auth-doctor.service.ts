import { BadRequestException, Injectable } from '@nestjs/common';
import { DoctorService } from '../../doctor/doctor.service.js';
import { CreateDoctorDto } from '../../doctor/dto/create-doctor.dto.js';
import { LoginDto } from '../dtos/login.dto.js';
import { HashingProvider } from '../providers/hashing.provider.js';
import { TokensProvider } from '../providers/tokens.provider.js';
import { MailService } from '../../mail/mail.service.js';
import { ConfigService } from '@nestjs/config';
import { VerifyEamilDto } from '../dtos/verify-email.dto.js';
import { ForgetPasswordDto } from '../dtos/forget-password.dto.js';
import { randomBytes } from 'crypto';
import { ResetPasswordDto } from '../dtos/reset-password.dto.js';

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

    const isMatch = await this.hashingProvider.comparePassword(
      dto.password,
      user.hashedPassword,
    );
    if (!isMatch) {
      throw new BadRequestException('Invalid Credentials');
    }
    const { accessToken, refreshToken } =
      await this.tokensProvider.createTokens({
        id: user.id,
        email: user.email,
        role: user.role,
      });

    return { accessToken, refreshToken };
  }
  public async verifyEmail(dto: VerifyEamilDto) {
    const user = await this.doctorsService.findOneByEmail(dto.email);
    if (!user || !user.hashedVerifyEmailToken) {
      throw new BadRequestException('Invalid Credentials');
    }

    const isMatch = await this.hashingProvider.comparePassword(
      dto.token,
      user.hashedVerifyEmailToken,
    );
    if (!isMatch) {
      throw new BadRequestException('Invalid Credentials');
    }
    await this.doctorsService.updateVerifyEmail(user);
    return { msg: 'Email is verified' };
  }
  public async forgetPassword(dto: ForgetPasswordDto) {
    const doctor = await this.doctorsService.findOneByEmail(dto.email);

    if (doctor) {
      const token = randomBytes(5).toString('hex');

      const hashedToken = await this.hashingProvider.hashPassword(token);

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
    console.log(doctor);
    if (!doctor || !doctor?.hashedForgetPasswordToken) {
      throw new BadRequestException('You do not has token');
    }
    const isMatch = await this.hashingProvider.comparePassword(
      dto.token,
      doctor.hashedForgetPasswordToken,
    );
    if (!isMatch) {
      throw new BadRequestException('Invalid Credentials');
    }

    await this.doctorsService.updateResetPassword(doctor, dto.newPassword);
    return { msg: 'your password updated' };
  }
}
