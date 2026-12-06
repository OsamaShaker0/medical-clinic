import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Controller, Get } from '@nestjs/common';
import { DoctorService } from './doctor.service.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRoleEnum } from '../auth/enums/users-role.enum.js';

// Doctors are created through POST /auth/doctors/register (email verification flow).
@ApiTags('Doctors')
@ApiBearerAuth()
@Controller('doctor')
export class DoctorController {
  constructor(private readonly doctorService: DoctorService) {}

  @Roles(UserRoleEnum.DOCTOR)
  @Get()
  findAll() {
    return this.doctorService.findAll();
  }
}
