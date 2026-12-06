import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { HealthRecordService } from './health-record.service.js';
import { PastOperationsService } from './past-operations.service.js';
import { ReportDiseaseService } from '../disease/report-disease.service.js';
import { CreateHealthRecordDto } from './dto/create-health-record.dto.js';
import { UpdateHealthRecordDto } from './dto/update-health-record.dto.js';
import { PastOperationDto } from './dto/create-past-operations.dto.js';
import { ReportDiseaseDto } from '../disease/dtos/report-disease.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRoleEnum } from '../auth/enums/users-role.enum.js';

// Only doctors can read or change health records. Records are never deleted.
@ApiTags('Health records')
@ApiBearerAuth()
@Roles(UserRoleEnum.DOCTOR)
@Controller('health-record')
export class HealthRecordController {
  constructor(
    private readonly healthRecordService: HealthRecordService,
    private readonly pastOperationsService: PastOperationsService,
    private readonly reportDiseaseService: ReportDiseaseService,
  ) {}

  @Post()
  create(@Body() createHealthRecordDto: CreateHealthRecordDto) {
    return this.healthRecordService.create(createHealthRecordDto);
  }

  @Get('patient/:patientId')
  findByPatient(@Param('patientId', ParseUUIDPipe) patientId: string) {
    return this.healthRecordService.findByPatient(patientId);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.healthRecordService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateHealthRecordDto: UpdateHealthRecordDto,
  ) {
    return this.healthRecordService.update(id, updateHealthRecordDto);
  }

  @Post(':id/operations')
  async addOperation(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() pastOperationDto: PastOperationDto,
  ) {
    // makes sure the record exists
    await this.healthRecordService.findOne(id);
    return await this.pastOperationsService.add(id, pastOperationDto);
  }

  @Delete(':id/operations/:operationId')
  async removeOperation(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('operationId', ParseUUIDPipe) operationId: string,
  ) {
    return await this.pastOperationsService.remove(id, operationId);
  }

  @Post(':id/diseases')
  async addDisease(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() reportDiseaseDto: ReportDiseaseDto,
  ) {
    // makes sure the record exists
    await this.healthRecordService.findOne(id);
    return await this.reportDiseaseService.add(id, reportDiseaseDto);
  }

  @Delete(':id/diseases/:reportId')
  async removeDisease(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('reportId', ParseUUIDPipe) reportId: string,
  ) {
    return await this.reportDiseaseService.remove(id, reportId);
  }
}
