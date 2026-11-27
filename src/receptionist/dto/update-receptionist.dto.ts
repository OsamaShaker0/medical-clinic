import { PartialType } from '@nestjs/mapped-types';
import { CreateReceptionistDto } from './create-receptionist.dto.js';

export class UpdateReceptionistDto extends PartialType(CreateReceptionistDto) {}
