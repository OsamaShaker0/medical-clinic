import { PartialType } from '@nestjs/swagger';
import { CreateReceptionistDto } from './create-receptionist.dto.js';

export class UpdateReceptionistDto extends PartialType(CreateReceptionistDto) {}
