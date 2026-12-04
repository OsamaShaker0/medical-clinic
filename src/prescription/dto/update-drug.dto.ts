import { PartialType } from '@nestjs/mapped-types';
import { CreateDrugDto } from './create-drug.dto.js';

export class UpdateDrugDto extends PartialType(CreateDrugDto) {}
