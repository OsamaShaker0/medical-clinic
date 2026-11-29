import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { ReceptionistService } from './receptionist.service.js';
import { CreateReceptionistDto } from './dto/create-receptionist.dto.js';
import { UpdateReceptionistDto } from './dto/update-receptionist.dto.js';

@Controller('receptionist')
export class ReceptionistController {
  constructor(private readonly receptionistService: ReceptionistService) {}

  @Post()
  create(@Body() createReceptionistDto: CreateReceptionistDto) {
    return this.receptionistService.create(createReceptionistDto);
  }

  @Get()
  findAll() {
    return this.receptionistService.findAll();
  }
}
