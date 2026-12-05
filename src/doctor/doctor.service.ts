import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateDoctorDto } from './dto/create-doctor.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Doctor } from './entities/doctor.entity.js';
import { Repository } from 'typeorm';
import { randomBytes } from 'crypto';
import { HashingProvider } from '../auth/providers/hashing.provider.js';
import {
  REFRESH_TOKEN_TTL_MS,
  RESET_PASSWORD_TOKEN_TTL_MS,
  VERIFY_EMAIL_TOKEN_TTL_MS,
} from '../auth/auth.constants.js';
@Injectable()
export class DoctorService {
  constructor(
    @InjectRepository(Doctor)
    private readonly doctorRepo: Repository<Doctor>,

    private readonly hashingProvider: HashingProvider,
  ) {}

  async findAll() {
    return await this.doctorRepo.find({
      select: {
        id: true,
        firstName: true,
        middleName: true,
        lastName: true,
        email: true,
        phone: true,
        specialization: true,
      },
    });
  }

  async findOneById(id: string) {
    return await this.doctorRepo.findOne({ where: { id } });
  }

  async findOneByEmail(email: string) {
    return await this.doctorRepo.findOne({ where: { email } });
  }

  async create(dto: CreateDoctorDto) {
    const isExist = await this.findOneByEmail(dto.email);
    if (isExist) {
      throw new BadRequestException('Email Exist ');
    }
    const hashedPassword = await this.hashingProvider.hash(dto.password);
    const verifyEmailToken = randomBytes(5).toString('hex');
    const hashedVerifyEmailToken =
      await this.hashingProvider.hash(verifyEmailToken);
    let doctor = this.doctorRepo.create({
      firstName: dto.firstName,
      middleName: dto.middleName,
      lastName: dto.lastName,
      email: dto.email,
      hashedPassword: hashedPassword,
      phone: dto.phone,
      hashedVerifyEmailToken: hashedVerifyEmailToken,
      verifyEmailTokenExpiresAt: new Date(
        Date.now() + VERIFY_EMAIL_TOKEN_TTL_MS,
      ),
      specialization: dto.specialization,
    });
    doctor = await this.doctorRepo.save(doctor);
    return { doctor, verifyEmailToken };
  }

  public async updateVerifyEmail(doctor: Doctor) {
    doctor.isVerified = true;
    doctor.hashedVerifyEmailToken = null;
    doctor.verifyEmailTokenExpiresAt = null;
    return await this.doctorRepo.save(doctor);
  }

  // creates a new verification code that replaces the old one
  public async createNewVerifyEmailToken(doctor: Doctor) {
    const verifyEmailToken = randomBytes(5).toString('hex');
    doctor.hashedVerifyEmailToken =
      await this.hashingProvider.hash(verifyEmailToken);
    doctor.verifyEmailTokenExpiresAt = new Date(
      Date.now() + VERIFY_EMAIL_TOKEN_TTL_MS,
    );
    await this.doctorRepo.save(doctor);
    return verifyEmailToken;
  }

  public async updateforgetPassword(doctor: Doctor, token: string) {
    doctor.hashedForgetPasswordToken = token;
    doctor.forgetPasswordTokenExpiresAt = new Date(
      Date.now() + RESET_PASSWORD_TOKEN_TTL_MS,
    );
    return await this.doctorRepo.save(doctor);
  }

  public async updateResetPassword(doctor: Doctor, newPassword: string) {
    const hashedPassword = await this.hashingProvider.hash(newPassword);
    doctor.hashedPassword = hashedPassword;
    doctor.hashedForgetPasswordToken = null;
    doctor.forgetPasswordTokenExpiresAt = null;
    doctor.hashedRefreshToken = null;
    doctor.refreshTokenExpiresAt = null;
    return await this.doctorRepo.save(doctor);
  }

  public async updateHashedRefreshToken(doctor: Doctor, refreshToken: string) {
    const hashedRefreshToken = await this.hashingProvider.hash(refreshToken);
    doctor.hashedRefreshToken = hashedRefreshToken;
    doctor.refreshTokenExpiresAt = new Date(
      Date.now() + REFRESH_TOKEN_TTL_MS,
    );
    return await this.doctorRepo.save(doctor);
  }

  public async removeRefreshToken(doctor: Doctor) {
    doctor.hashedRefreshToken = null;
    doctor.refreshTokenExpiresAt = null;
    return await this.doctorRepo.save(doctor);
  }

  public async saveDoctor(doctor: Doctor) {
    return await this.doctorRepo.save(doctor);
  }
}
