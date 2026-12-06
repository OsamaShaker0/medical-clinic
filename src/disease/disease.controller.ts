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
import { DiseaseService } from './disease.service.js';
import { CreateChronicDiseaseDto } from './dtos/create-chronic-disease.dto.js';
import { UpdateChronicDiseaseDto } from './dtos/update-chronic-disease.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRoleEnum } from '../auth/enums/users-role.enum.js';

// The catalog of chronic diseases. Only doctors manage it.
@ApiTags('Chronic diseases')
@ApiBearerAuth()
@Roles(UserRoleEnum.DOCTOR)
@Controller('disease')
export class DiseaseController {
  constructor(private readonly diseaseService: DiseaseService) {}

  @Post()
  create(@Body() createChronicDiseaseDto: CreateChronicDiseaseDto) {
    return this.diseaseService.create(createChronicDiseaseDto);
  }

  @Get()
  findAll() {
    return this.diseaseService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.diseaseService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateChronicDiseaseDto: UpdateChronicDiseaseDto,
  ) {
    return this.diseaseService.update(id, updateChronicDiseaseDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.diseaseService.remove(id);
  }
}
