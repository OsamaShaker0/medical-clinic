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
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig],
      envFilePath: '.env',

      validationSchema: validationSchema,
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
    DoctorModule,
    ReceptionistModule,
    PatientModule,
    AppointmentModule,
    PrescriptionModule,
    HealthRecordModule,
    DiseaseModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
