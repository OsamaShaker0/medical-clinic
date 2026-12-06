import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { DrugService } from './drug.service.js';
import { CreateDrugDto } from './dto/create-drug.dto.js';
import { UpdateDrugDto } from './dto/update-drug.dto.js';
import { FindDrugsQueryDto } from './dto/find-drugs-query.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRoleEnum } from '../auth/enums/users-role.enum.js';

@ApiTags('Drugs')
@ApiBearerAuth()
@Roles(UserRoleEnum.DOCTOR)
@Controller('drug')
export class DrugController {
  constructor(private readonly drugService: DrugService) {}

  @Post()
  create(@Body() createDrugDto: CreateDrugDto) {
    return this.drugService.create(createDrugDto);
  }

  @Get()
  findAll(@Query() query: FindDrugsQueryDto) {
    return this.drugService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.drugService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDrugDto: UpdateDrugDto,
  ) {
    return this.drugService.update(id, updateDrugDto);
  }
}
