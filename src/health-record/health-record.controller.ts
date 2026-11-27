import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { HealthRecordService } from './health-record.service.js';
import { CreateHealthRecordDto } from './dto/create-health-record.dto.js';
import { UpdateHealthRecordDto } from './dto/update-health-record.dto.js';

@Controller('health-record')
export class HealthRecordController {
  constructor(private readonly healthRecordService: HealthRecordService) {}

  @Post()
  create(@Body() createHealthRecordDto: CreateHealthRecordDto) {
    return this.healthRecordService.create(createHealthRecordDto);
  }

  @Get()
  findAll() {
    return this.healthRecordService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.healthRecordService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateHealthRecordDto: UpdateHealthRecordDto) {
    return this.healthRecordService.update(+id, updateHealthRecordDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.healthRecordService.remove(+id);
  }
}
