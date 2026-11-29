import { BadRequestException, Injectable } from '@nestjs/common';

import { LoginDto } from '../dtos/login.dto.js';
import { HashingProvider } from '../providers/hashing.provider.js';
import { TokensProvider } from '../providers/tokens.provider.js';
import { MailService } from '../../mail/mail.service.js';
import { ConfigService } from '@nestjs/config';
import { VerifyEamilDto } from '../dtos/verify-email.dto.js';
import { ForgetPasswordDto } from '../dtos/forget-password.dto.js';
import { randomBytes } from 'crypto';
import { ResetPasswordDto } from '../dtos/reset-password.dto.js';
import { CreateReceptionistDto } from '../../receptionist/dto/create-receptionist.dto.js';
import { ReceptionistService } from '../../receptionist/receptionist.service.js';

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
    const user = await this.receptionistService.findOneByEmail(dto.email);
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
    await this.receptionistService.updateVerifyEmail(user);
    return { msg: 'Email is verified' };
  }
  public async forgetPassword(dto: ForgetPasswordDto) {
    const receptionist = await this.receptionistService.findOneByEmail(
      dto.email,
    );

    if (receptionist) {
      const token = randomBytes(5).toString('hex');

      const hashedToken = await this.hashingProvider.hashPassword(token);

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
    console.log(receptionist);
    if (!receptionist || !receptionist?.hashedForgetPasswordToken) {
      throw new BadRequestException('You do not has token');
    }
    const isMatch = await this.hashingProvider.comparePassword(
      dto.token,
      receptionist.hashedForgetPasswordToken,
    );
    if (!isMatch) {
      throw new BadRequestException('Invalid Credentials');
    }

    await this.receptionistService.updateResetPassword(
      receptionist,
      dto.newPassword,
    );
    return { msg: 'your password updated' };
  }
}
