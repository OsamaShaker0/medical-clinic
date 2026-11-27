import { Controller } from '@nestjs/common';
import { DiseaseService } from './disease.service.js';

@Controller('disease')
export class DiseaseController {
  constructor(private readonly diseaseService: DiseaseService) {}
}
