import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateReceptionistDto } from './dto/create-receptionist.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Receptionist } from './entities/receptionist.entity.js';
import { Repository } from 'typeorm';
import { randomBytes } from 'crypto';
import { HashingProvider } from '../auth/providers/hashing.provider.js';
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
      shiftTime: dto.shiftTime,
    });
    receptionist = await this.receptionistRepo.save(receptionist);
    return { receptionist, verifyEmailToken };
  }

  public async updateVerifyEmail(receptionist: Receptionist) {
    receptionist.isVerified = true;
    receptionist.hashedVerifyEmailToken = null;
    return await this.receptionistRepo.save(receptionist);
  }

  public async updateforgetPassword(receptionist: Receptionist, token: string) {
    receptionist.hashedForgetPasswordToken = token;
    return await this.receptionistRepo.save(receptionist);
  }

  public async updateResetPassword(
    receptionist: Receptionist,
    newPassword: string,
  ) {
    const hashedPassword = await this.hashingProvider.hash(newPassword);

    receptionist.hashedPassword = hashedPassword;
    receptionist.hashedForgetPasswordToken = null;
    receptionist.hashedRefreshToken = null;

    return this.receptionistRepo.save(receptionist);
  }

  public async updateHashedRefreshToken(
    receptionist: Receptionist,
    refreshToken: string,
  ): Promise<Receptionist> {
    const hashedRefreshToken = await this.hashingProvider.hash(refreshToken);

    receptionist.hashedRefreshToken = hashedRefreshToken;

    return this.receptionistRepo.save(receptionist);
  }

  public async saveReceptionist(receptionist: Receptionist) {
    return await this.receptionistRepo.save(receptionist);
  }
}
