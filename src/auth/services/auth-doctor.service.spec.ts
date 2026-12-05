import { BadRequestException, ForbiddenException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { AuthDoctorService } from './auth-doctor.service.js';
import type { DoctorService } from '../../doctor/doctor.service.js';
import type { HashingProvider } from '../providers/hashing.provider.js';
import type { TokensProvider } from '../providers/tokens.provider.js';
import type { MailService } from '../../mail/mail.service.js';
import { UserRoleEnum } from '../enums/users-role.enum.js';

const inFuture = () => new Date(Date.now() + 60 * 60 * 1000);
const inPast = () => new Date(Date.now() - 60 * 1000);

function makeDoctor(overrides: Record<string, unknown> = {}) {
  return {
    id: 'doctor-1',
    email: 'doc@test.com',
    role: UserRoleEnum.DOCTOR,
    isVerified: true,
    hashedPassword: 'hashed-password',
    hashedVerifyEmailToken: 'hashed-verify',
    verifyEmailTokenExpiresAt: inFuture(),
    hashedForgetPasswordToken: 'hashed-reset',
    forgetPasswordTokenExpiresAt: inFuture(),
    hashedRefreshToken: 'hashed-refresh',
    refreshTokenExpiresAt: inFuture(),
    ...overrides,
  };
}

describe('AuthDoctorService', () => {
  let doctorsService: {
    findOneByEmail: Mock;
    findOneById: Mock;
    updateHashedRefreshToken: Mock;
    updateVerifyEmail: Mock;
    updateforgetPassword: Mock;
    updateResetPassword: Mock;
    removeRefreshToken: Mock;
    createNewVerifyEmailToken: Mock;
  };
  let hashingProvider: { compare: Mock; hash: Mock };
  let tokensProvider: {
    createTokens: Mock;
    decodeAccessToken: Mock;
    forgetPasswordToken: Mock;
  };
  let mailService: { sendEmail: Mock };
  let configService: { getOrThrow: Mock };
  let service: AuthDoctorService;

  beforeEach(() => {
    doctorsService = {
      findOneByEmail: vi.fn(),
      findOneById: vi.fn(),
      updateHashedRefreshToken: vi.fn().mockResolvedValue(undefined),
      updateVerifyEmail: vi.fn().mockResolvedValue(undefined),
      updateforgetPassword: vi.fn().mockResolvedValue(undefined),
      updateResetPassword: vi.fn().mockResolvedValue(undefined),
      removeRefreshToken: vi.fn().mockResolvedValue(undefined),
      createNewVerifyEmailToken: vi.fn().mockResolvedValue('123456'),
    };
    hashingProvider = {
      compare: vi.fn().mockResolvedValue(true),
      hash: vi.fn().mockResolvedValue('hashed-token'),
    };
    tokensProvider = {
      createTokens: vi
        .fn()
        .mockResolvedValue({ accessToken: 'access', refreshToken: 'refresh' }),
      decodeAccessToken: vi
        .fn()
        .mockResolvedValue({ id: 'doctor-1', role: UserRoleEnum.DOCTOR }),
      forgetPasswordToken: vi.fn().mockResolvedValue('reset-code'),
    };
    mailService = { sendEmail: vi.fn().mockResolvedValue(undefined) };
    configService = { getOrThrow: vi.fn().mockReturnValue('clinic@test.com') };

    service = new AuthDoctorService(
      doctorsService as unknown as DoctorService,
      hashingProvider as unknown as HashingProvider,
      tokensProvider as unknown as TokensProvider,
      mailService as unknown as MailService,
      configService as unknown as ConfigService,
    );
  });

  describe('loginDoctor', () => {
    const dto = { email: 'doc@test.com', password: 'secret123' };

    it('returns tokens and saves the refresh token', async () => {
      const doctor = makeDoctor();
      doctorsService.findOneByEmail.mockResolvedValue(doctor);

      const result = await service.loginDoctor(dto);

      expect(result).toEqual({ accessToken: 'access', refreshToken: 'refresh' });
      expect(tokensProvider.createTokens).toHaveBeenCalledWith({
        id: 'doctor-1',
        role: UserRoleEnum.DOCTOR,
      });
      expect(doctorsService.updateHashedRefreshToken).toHaveBeenCalledWith(
        doctor,
        'refresh',
      );
    });

    it('rejects an unknown email', async () => {
      doctorsService.findOneByEmail.mockResolvedValue(null);

      await expect(service.loginDoctor(dto)).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it('rejects a doctor who did not verify the email', async () => {
      doctorsService.findOneByEmail.mockResolvedValue(
        makeDoctor({ isVerified: false }),
      );

      await expect(service.loginDoctor(dto)).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(tokensProvider.createTokens).not.toHaveBeenCalled();
    });

    it('rejects a wrong password', async () => {
      doctorsService.findOneByEmail.mockResolvedValue(makeDoctor());
      hashingProvider.compare.mockResolvedValue(false);

      await expect(service.loginDoctor(dto)).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(tokensProvider.createTokens).not.toHaveBeenCalled();
    });

    it('gives the same message for unknown email and wrong password', async () => {
      doctorsService.findOneByEmail.mockResolvedValueOnce(null);
      const unknown = await service.loginDoctor(dto).catch((e: Error) => e);

      doctorsService.findOneByEmail.mockResolvedValueOnce(makeDoctor());
      hashingProvider.compare.mockResolvedValueOnce(false);
      const wrong = await service.loginDoctor(dto).catch((e: Error) => e);

      expect((unknown as Error).message).toBe((wrong as Error).message);
    });
  });

  describe('verifyEmail', () => {
    const dto = { email: 'doc@test.com', token: '123456' };

    it('verifies the email with a correct and fresh code', async () => {
      const doctor = makeDoctor({ isVerified: false });
      doctorsService.findOneByEmail.mockResolvedValue(doctor);

      const result = await service.verifyEmail(dto);

      expect(doctorsService.updateVerifyEmail).toHaveBeenCalledWith(doctor);
      expect(result).toEqual({ msg: 'Email is verified' });
    });

    it('rejects when the doctor does not exist', async () => {
      doctorsService.findOneByEmail.mockResolvedValue(null);

      await expect(service.verifyEmail(dto)).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it('rejects when there is no code saved', async () => {
      doctorsService.findOneByEmail.mockResolvedValue(
        makeDoctor({ hashedVerifyEmailToken: null }),
      );

      await expect(service.verifyEmail(dto)).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it('rejects a wrong code', async () => {
      doctorsService.findOneByEmail.mockResolvedValue(makeDoctor());
      hashingProvider.compare.mockResolvedValue(false);

      await expect(service.verifyEmail(dto)).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(doctorsService.updateVerifyEmail).not.toHaveBeenCalled();
    });

    it('rejects an expired code even if it is correct', async () => {
      doctorsService.findOneByEmail.mockResolvedValue(
        makeDoctor({ verifyEmailTokenExpiresAt: inPast() }),
      );

      await expect(service.verifyEmail(dto)).rejects.toThrow(/expired/i);
      expect(doctorsService.updateVerifyEmail).not.toHaveBeenCalled();
    });

    it('rejects when the expiry date is missing', async () => {
      doctorsService.findOneByEmail.mockResolvedValue(
        makeDoctor({ verifyEmailTokenExpiresAt: null }),
      );

      await expect(service.verifyEmail(dto)).rejects.toThrow(/expired/i);
    });
  });

  describe('forgetPassword', () => {
    it('sends a reset code to an existing doctor', async () => {
      const doctor = makeDoctor();
      doctorsService.findOneByEmail.mockResolvedValue(doctor);

      await service.forgetPassword({ email: doctor.email });

      expect(doctorsService.updateforgetPassword).toHaveBeenCalledWith(
        doctor,
        'hashed-token',
      );
      expect(mailService.sendEmail).toHaveBeenCalledTimes(1);
    });

    it('does not save the plain code, only the hash', async () => {
      doctorsService.findOneByEmail.mockResolvedValue(makeDoctor());

      await service.forgetPassword({ email: 'doc@test.com' });

      expect(hashingProvider.hash).toHaveBeenCalledWith('reset-code');
      const saved = doctorsService.updateforgetPassword.mock.calls[0][1];
      expect(saved).not.toBe('reset-code');
    });

    it('gives the same answer when the email does not exist', async () => {
      doctorsService.findOneByEmail.mockResolvedValueOnce(makeDoctor());
      const existing = await service.forgetPassword({ email: 'a@test.com' });

      doctorsService.findOneByEmail.mockResolvedValueOnce(null);
      const missing = await service.forgetPassword({ email: 'b@test.com' });

      expect(missing).toEqual(existing);
    });

    it('sends nothing when the email does not exist', async () => {
      doctorsService.findOneByEmail.mockResolvedValue(null);

      await service.forgetPassword({ email: 'nobody@test.com' });

      expect(mailService.sendEmail).not.toHaveBeenCalled();
      expect(doctorsService.updateforgetPassword).not.toHaveBeenCalled();
    });
  });

  describe('resetPassword', () => {
    const dto = {
      email: 'doc@test.com',
      token: 'reset-code',
      newPassword: 'newPassword123',
    };

    it('changes the password with a correct and fresh code', async () => {
      const doctor = makeDoctor();
      doctorsService.findOneByEmail.mockResolvedValue(doctor);

      const result = await service.resetPassword(dto);

      expect(doctorsService.updateResetPassword).toHaveBeenCalledWith(
        doctor,
        'newPassword123',
      );
      expect(result).toEqual({ msg: 'your password updated' });
    });

    it('rejects when the doctor does not exist', async () => {
      doctorsService.findOneByEmail.mockResolvedValue(null);

      await expect(service.resetPassword(dto)).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it('rejects when no reset code was requested', async () => {
      doctorsService.findOneByEmail.mockResolvedValue(
        makeDoctor({ hashedForgetPasswordToken: null }),
      );

      await expect(service.resetPassword(dto)).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it('rejects a wrong code', async () => {
      doctorsService.findOneByEmail.mockResolvedValue(makeDoctor());
      hashingProvider.compare.mockResolvedValue(false);

      await expect(service.resetPassword(dto)).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(doctorsService.updateResetPassword).not.toHaveBeenCalled();
    });

    it('rejects an expired code even if it is correct', async () => {
      doctorsService.findOneByEmail.mockResolvedValue(
        makeDoctor({ forgetPasswordTokenExpiresAt: inPast() }),
      );

      await expect(service.resetPassword(dto)).rejects.toThrow(/expired/i);
      expect(doctorsService.updateResetPassword).not.toHaveBeenCalled();
    });
  });

  describe('refreshTokens', () => {
    const dto = { accessToken: 'old-access', refreshToken: 'old-refresh' };

    it('gives new tokens and saves the new refresh token', async () => {
      const doctor = makeDoctor();
      doctorsService.findOneById.mockResolvedValue(doctor);

      const result = await service.refreshTokens(dto);

      expect(result).toEqual({ accessToken: 'access', refreshToken: 'refresh' });
      expect(doctorsService.updateHashedRefreshToken).toHaveBeenCalledWith(
        doctor,
        'refresh',
      );
    });

    it('rejects when the access token cannot be decoded', async () => {
      tokensProvider.decodeAccessToken.mockResolvedValue(null);

      await expect(service.refreshTokens(dto)).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it('rejects when the doctor does not exist', async () => {
      doctorsService.findOneById.mockResolvedValue(null);

      await expect(service.refreshTokens(dto)).rejects.toBeInstanceOf(
        ForbiddenException,
      );
    });

    it('rejects after logout (no refresh token saved)', async () => {
      doctorsService.findOneById.mockResolvedValue(
        makeDoctor({ hashedRefreshToken: null }),
      );

      await expect(service.refreshTokens(dto)).rejects.toBeInstanceOf(
        ForbiddenException,
      );
    });

    it('rejects an expired refresh token', async () => {
      doctorsService.findOneById.mockResolvedValue(
        makeDoctor({ refreshTokenExpiresAt: inPast() }),
      );

      await expect(service.refreshTokens(dto)).rejects.toBeInstanceOf(
        ForbiddenException,
      );
      expect(tokensProvider.createTokens).not.toHaveBeenCalled();
    });

    it('rejects when the expiry date is missing', async () => {
      doctorsService.findOneById.mockResolvedValue(
        makeDoctor({ refreshTokenExpiresAt: null }),
      );

      await expect(service.refreshTokens(dto)).rejects.toBeInstanceOf(
        ForbiddenException,
      );
    });

    it('rejects a refresh token that does not match', async () => {
      doctorsService.findOneById.mockResolvedValue(makeDoctor());
      hashingProvider.compare.mockResolvedValue(false);

      await expect(service.refreshTokens(dto)).rejects.toBeInstanceOf(
        ForbiddenException,
      );
      expect(tokensProvider.createTokens).not.toHaveBeenCalled();
    });
  });

  describe('logout', () => {
    it('removes the refresh token', async () => {
      const doctor = makeDoctor();
      doctorsService.findOneById.mockResolvedValue(doctor);

      const result = await service.logout('doctor-1');

      expect(doctorsService.removeRefreshToken).toHaveBeenCalledWith(doctor);
      expect(result).toEqual({ msg: 'Logged out' });
    });

    it('does not fail when the doctor is not found', async () => {
      doctorsService.findOneById.mockResolvedValue(null);

      const result = await service.logout('missing');

      expect(doctorsService.removeRefreshToken).not.toHaveBeenCalled();
      expect(result).toEqual({ msg: 'Logged out' });
    });
  });

  describe('resendVerification', () => {
    it('sends a new code to an unverified doctor', async () => {
      const doctor = makeDoctor({ isVerified: false });
      doctorsService.findOneByEmail.mockResolvedValue(doctor);

      await service.resendVerification({ email: doctor.email });

      expect(doctorsService.createNewVerifyEmailToken).toHaveBeenCalledWith(
        doctor,
      );
      expect(mailService.sendEmail).toHaveBeenCalledTimes(1);
    });

    it('sends nothing to a doctor who is already verified', async () => {
      doctorsService.findOneByEmail.mockResolvedValue(makeDoctor());

      await service.resendVerification({ email: 'doc@test.com' });

      expect(mailService.sendEmail).not.toHaveBeenCalled();
    });

    it('sends nothing when the email does not exist', async () => {
      doctorsService.findOneByEmail.mockResolvedValue(null);

      await service.resendVerification({ email: 'nobody@test.com' });

      expect(mailService.sendEmail).not.toHaveBeenCalled();
    });

    it('gives the same answer in all three cases', async () => {
      doctorsService.findOneByEmail.mockResolvedValueOnce(
        makeDoctor({ isVerified: false }),
      );
      const unverified = await service.resendVerification({ email: 'a@t.com' });

      doctorsService.findOneByEmail.mockResolvedValueOnce(makeDoctor());
      const verified = await service.resendVerification({ email: 'b@t.com' });

      doctorsService.findOneByEmail.mockResolvedValueOnce(null);
      const missing = await service.resendVerification({ email: 'c@t.com' });

      expect(verified).toEqual(unverified);
      expect(missing).toEqual(unverified);
    });
  });
});
