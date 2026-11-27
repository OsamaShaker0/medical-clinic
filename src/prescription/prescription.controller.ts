import { Controller } from '@nestjs/common';
import { PrescriptionService } from './prescription.service.js';

@Controller('prescription')
export class PrescriptionController {
  constructor(private readonly prescriptionService: PrescriptionService) {}
}
