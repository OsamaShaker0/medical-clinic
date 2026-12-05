import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import databaseConfig from './config/database.config.js';
import { validationSchema } from './config/validationSchema.js';
import { DoctorModule } from './doctor/doctor.module.js';
import { ReceptionistModule } from './receptionist/receptionist.module.js';
import { PatientModule } from './patient/patient.module.js';
import { AppointmentModule } from './appointment/appointment.module.js';
import { PrescriptionModule } from './prescription/prescription.module.js';
import { HealthRecordModule } from './health-record/health-record.module.js';
import { DiseaseModule } from './disease/disease.module.js';
import { AuthModule } from './auth/auth.module.js';
import { JwtModule } from '@nestjs/jwt';
import { MailModule } from './mail/mail.module.js';
import jwtConfig from './config/jwt.config.js';
import emailConfig from './config/email.config.js';
import redisConfig from './config/redis.config.js';
import { BullModule } from '@nestjs/bullmq';
import { APP_GUARD } from '@nestjs/core';
import { AuthenticationGuard } from './auth/guards/authentication.guard.js';
import { RoleGuard } from './auth/guards/role.guard.js';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, jwtConfig, emailConfig, redisConfig],
      envFilePath: '.env',

      validationSchema: validationSchema,
    }),
    JwtModule.registerAsync({
      global: true,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow('jwt.secret'),
        signOptions: {
          issuer: configService.getOrThrow('jwt.tokenIssuer'),
          audience: configService.getOrThrow('jwt.audience'),
          expiresIn: configService.getOrThrow('jwt.accessExpiresIn'),
        },
      }),
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.getOrThrow<string>('database.host'),
        port: configService.getOrThrow<number>('database.port'),
        username: configService.getOrThrow<string>('database.username'),
        password: configService.getOrThrow<string>('database.password'),
        database: configService.getOrThrow<string>('database.name'),
        autoLoadEntities:
          configService.getOrThrow<boolean>('database.autoLoad'),
        synchronize: configService.getOrThrow<boolean>('database.synchronize'),
      }),
    }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        connection: {
          host: configService.getOrThrow<string>('redis.host'),
          port: configService.getOrThrow<number>('redis.port'),
        },
      }),
    }),
    DoctorModule,
    ReceptionistModule,
    PatientModule,
    AppointmentModule,
    PrescriptionModule,
    HealthRecordModule,
    DiseaseModule,
    AuthModule,
    MailModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthenticationGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RoleGuard,
    },
  ],
})
export class AppModule {}
