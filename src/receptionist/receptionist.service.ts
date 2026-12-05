import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateReceptionistDto } from './dto/create-receptionist.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Receptionist } from './entities/receptionist.entity.js';
import { Repository } from 'typeorm';
import { randomBytes } from 'crypto';
import { HashingProvider } from '../auth/providers/hashing.provider.js';
import {
  REFRESH_TOKEN_TTL_MS,
  RESET_PASSWORD_TOKEN_TTL_MS,
  VERIFY_EMAIL_TOKEN_TTL_MS,
} from '../auth/auth.constants.js';
@Injectable()
export class ReceptionistService {
  constructor(
    @InjectRepository(Receptionist)
    private readonly receptionistRepo: Repository<Receptionist>,

    private readonly hashingProvider: HashingProvider,
  ) {}

  async findAll() {
    return await this.receptionistRepo.find({
      select: {
        id: true,
        firstName: true,
        middleName: true,
        lastName: true,
        email: true,
        phone: true,
        shiftTime: true,
      },
    });
  }

  async findOneById(id: string) {
    return await this.receptionistRepo.findOne({ where: { id } });
  }

  async findOneByEmail(email: string) {
    return await this.receptionistRepo.findOne({ where: { email } });
  }

  async create(dto: CreateReceptionistDto) {
    const isExist = await this.findOneByEmail(dto.email);
    if (isExist) {
      throw new BadRequestException('Email Exist');
    }
    const hashedPassword = await this.hashingProvider.hash(dto.password);
    const verifyEmailToken = randomBytes(5).toString('hex');
    const hashedVerifyEmailToken =
      await this.hashingProvider.hash(verifyEmailToken);
    let receptionist = this.receptionistRepo.create({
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
      shiftTime: dto.shiftTime,
    });
    receptionist = await this.receptionistRepo.save(receptionist);
    return { receptionist, verifyEmailToken };
  }

  public async updateVerifyEmail(receptionist: Receptionist) {
    receptionist.isVerified = true;
    receptionist.hashedVerifyEmailToken = null;
    receptionist.verifyEmailTokenExpiresAt = null;
    return await this.receptionistRepo.save(receptionist);
  }

  // creates a new verification code that replaces the old one
  public async createNewVerifyEmailToken(receptionist: Receptionist) {
    const verifyEmailToken = randomBytes(5).toString('hex');
    receptionist.hashedVerifyEmailToken =
      await this.hashingProvider.hash(verifyEmailToken);
    receptionist.verifyEmailTokenExpiresAt = new Date(
      Date.now() + VERIFY_EMAIL_TOKEN_TTL_MS,
    );
    await this.receptionistRepo.save(receptionist);
    return verifyEmailToken;
  }

  public async updateforgetPassword(receptionist: Receptionist, token: string) {
    receptionist.hashedForgetPasswordToken = token;
    receptionist.forgetPasswordTokenExpiresAt = new Date(
      Date.now() + RESET_PASSWORD_TOKEN_TTL_MS,
    );
    return await this.receptionistRepo.save(receptionist);
  }

  public async updateResetPassword(
    receptionist: Receptionist,
    newPassword: string,
  ) {
    const hashedPassword = await this.hashingProvider.hash(newPassword);

    receptionist.hashedPassword = hashedPassword;
    receptionist.hashedForgetPasswordToken = null;
    receptionist.forgetPasswordTokenExpiresAt = null;
    receptionist.hashedRefreshToken = null;
    receptionist.refreshTokenExpiresAt = null;

    return this.receptionistRepo.save(receptionist);
  }

  public async updateHashedRefreshToken(
    receptionist: Receptionist,
    refreshToken: string,
  ): Promise<Receptionist> {
    const hashedRefreshToken = await this.hashingProvider.hash(refreshToken);

    receptionist.hashedRefreshToken = hashedRefreshToken;
    receptionist.refreshTokenExpiresAt = new Date(
      Date.now() + REFRESH_TOKEN_TTL_MS,
    );

    return this.receptionistRepo.save(receptionist);
  }

  public async removeRefreshToken(receptionist: Receptionist) {
    receptionist.hashedRefreshToken = null;
    receptionist.refreshTokenExpiresAt = null;
    return await this.receptionistRepo.save(receptionist);
  }

  public async saveReceptionist(receptionist: Receptionist) {
    return await this.receptionistRepo.save(receptionist);
  }
}
