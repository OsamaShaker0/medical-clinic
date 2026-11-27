import { PartialType } from '@nestjs/mapped-types';
import { CreateHealthRecordDto } from './create-health-record.dto.js';

export class UpdateHealthRecordDto extends PartialType(CreateHealthRecordDto) {}
