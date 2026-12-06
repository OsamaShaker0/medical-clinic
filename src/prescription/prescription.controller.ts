import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { PrescriptionService } from './prescription.service.js';
import { CreatePrescriptionDto } from './dto/create-prescription.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { UserRoleEnum } from '../auth/enums/users-role.enum.js';
import { type Payload } from '../auth/providers/tokens.provider.js';

@ApiTags('Prescriptions')
@ApiBearerAuth()
@Roles(UserRoleEnum.DOCTOR)
@Controller('prescription')
export class PrescriptionController {
  constructor(private readonly prescriptionService: PrescriptionService) {}

  @Post()
  create(
    @Body() createPrescriptionDto: CreatePrescriptionDto,
    @CurrentUser() user: Payload,
  ) {
    return this.prescriptionService.create(createPrescriptionDto, user);
  }

  @Get()
  findAll(
    
  ) {
    return this.prescriptionService.findAll();
  }

  @Get(':id')
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: Payload,
  ) {
    return this.prescriptionService.findOne(id, user);
  }
}
