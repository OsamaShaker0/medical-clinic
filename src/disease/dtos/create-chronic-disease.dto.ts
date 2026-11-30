import { IsNotEmpty, IsString } from 'class-validator';

export class CreateChronicDiseaseDto {
  @IsNotEmpty()
  @IsString()
  name: string;
}
