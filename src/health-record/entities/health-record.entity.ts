import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  type Relation,
} from 'typeorm';
import { Patient } from '../../patient/entities/patient.entity.js';
import { BloodTypeEnum } from '../enums/blood-type.enum.js';
import { PastOperations } from './past-operation.entity.js';
import { ReportChronicDisaese } from '../../disease/entities/report-chronic-disease.entity.js';

@Entity('health_records')
export class HealthRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // JoinColumn makes this column unique: one record per patient
  @OneToOne(() => Patient, (patient) => patient.healthReport)
  @JoinColumn()
  patient: Relation<Patient>;

  @Column({ type: 'enum', enum: BloodTypeEnum, nullable: true })
  bloodType: BloodTypeEnum;

  @OneToMany(() => PastOperations, (operation) => operation.healthRecord)
  pastOperations: PastOperations[];

  @OneToMany(
    () => ReportChronicDisaese,
    (reportChronic) => reportChronic.healthRecord,
  )
  reportChronicDisaese: ReportChronicDisaese[];

  @Column({ type: 'text', nullable: true })
  generalNotes: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
