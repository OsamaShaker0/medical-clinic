import { forwardRef, Module } from '@nestjs/common';
import { AuthDoctorService } from './services/auth-doctor.service.js';
import { AuthController } from './controllers/auth-doctor.controller.js';
import { BcryptProvider } from './providers/bcrypt.provider.js';
import { HashingProvider } from './providers/hashing.provider.js';
import { DoctorModule } from '../doctor/doctor.module.js';
import { TokensProvider } from './providers/tokens.provider.js';
import { AuthReceptionistService } from './services/auth-receptionist.service.js';
import { AuthReceptionistController } from './controllers/auth-receptionist.controller.js';
import { ReceptionistModule } from '../receptionist/receptionist.module.js';
const hashh = new BcryptProvider()

@Module({
  imports: [
    forwardRef(() => DoctorModule),
    forwardRef(() => ReceptionistModule),
  ],
  controllers: [AuthController, AuthReceptionistController],
  providers: [
    AuthDoctorService,
    {
      provide: HashingProvider,
      useClass: BcryptProvider,
    },
    TokensProvider,
    AuthReceptionistService,
  ],
  exports: [HashingProvider],
})
export class AuthModule {}
