import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { HealthRecord } from '../../health-record/entities/health-record.entity.js';
import { ChronicDisease } from './chronic-disease.entity.js';

// One row = one chronic disease diagnosed for one patient's health record.
@Entity('report_chronic_disease')
export class ReportChronicDisease {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(
    () => HealthRecord,
    (healthRecord) => healthRecord.reportChronicDisease,
    { onDelete: 'CASCADE' },
  )
  healthRecord: Relation<HealthRecord>;

  @ManyToOne(() => ChronicDisease)
  chronicDisease: Relation<ChronicDisease>;

  @Column({ type: 'date' })
  diagnosticDate: string;

  @Column({ type: 'text', nullable: true })
  notes?: string;
}
