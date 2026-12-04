import { PartialType, PickType } from '@nestjs/mapped-types';
import { CreateHealthRecordDto } from './create-health-record.dto.js';

// The patient of a record never changes.
export class UpdateHealthRecordDto extends PartialType(
  PickType(CreateHealthRecordDto, ['bloodType', 'generalNotes'] as const),
) {}
