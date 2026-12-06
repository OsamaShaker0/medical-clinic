import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Controller, Get } from '@nestjs/common';
import { ReceptionistService } from './receptionist.service.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRoleEnum } from '../auth/enums/users-role.enum.js';

// Receptionists are created through POST /auth/receptionists/register.
@ApiTags('Receptionists')
@ApiBearerAuth()
@Controller('receptionist')
export class ReceptionistController {
  constructor(private readonly receptionistService: ReceptionistService) {}

  @Roles(UserRoleEnum.DOCTOR)
  @Get()
  findAll() {
    return this.receptionistService.findAll();
  }
}
