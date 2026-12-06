import { PartialType } from '@nestjs/swagger';
import { CreateDrugDto } from './create-drug.dto.js';

export class UpdateDrugDto extends PartialType(CreateDrugDto) {}
