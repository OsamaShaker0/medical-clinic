import { Injectable } from '@nestjs/common';
import { CreateReceptionistDto } from './dto/create-receptionist.dto.js';
import { UpdateReceptionistDto } from './dto/update-receptionist.dto.js';

@Injectable()
export class ReceptionistService {
  create(createReceptionistDto: CreateReceptionistDto) {
    return 'This action adds a new receptionist';
  }

  findAll() {
    return `This action returns all receptionist`;
  }

  findOne(id: number) {
    return `This action returns a #${id} receptionist`;
  }

  update(id: number, updateReceptionistDto: UpdateReceptionistDto) {
    return `This action updates a #${id} receptionist`;
  }

  remove(id: number) {
    return `This action removes a #${id} receptionist`;
  }
}
