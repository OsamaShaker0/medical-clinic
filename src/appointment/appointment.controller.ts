import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,

} from '@nestjs/common';
import { AppointmentService } from './appointment.service.js';
import { CreateAppointmentDto } from './dto/create-appointment.dto.js';
import { UpdateAppointmentDto } from './dto/update-appointment.dto.js';
import { UpdateAppointmentStatusDto } from './dto/update-appointment-status.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { UserRoleEnum } from '../auth/enums/users-role.enum.js';
import { type Payload } from '../auth/providers/tokens.provider.js';

@ApiTags('Appointments')
@ApiBearerAuth()
@Roles(UserRoleEnum.DOCTOR, UserRoleEnum.RECEPTIONIST)
@Controller('appointment')
export class AppointmentController {
  constructor(private readonly appointmentService: AppointmentService) {}

  @Post()
  create(
    @Body() createAppointmentDto: CreateAppointmentDto,
    @CurrentUser() user: Payload,
  ) {
    return this.appointmentService.create(createAppointmentDto, user);
  }

  @Get()
  findAll() {
    return this.appointmentService.findAll();
  }

  @Get(':id')
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: Payload,
  ) {
    return this.appointmentService.findOne(id, user);
  }

  @Patch(':id')
  reschedule(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateAppointmentDto: UpdateAppointmentDto,
    @CurrentUser() user: Payload,
  ) {
    return this.appointmentService.reschedule(id, updateAppointmentDto, user);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateStatusDto: UpdateAppointmentStatusDto,
    @CurrentUser() user: Payload,
  ) {
    return this.appointmentService.updateStatus(id, updateStatusDto, user);
  }
}
